import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type Method } from 'axios'
import { getActivePinia } from 'pinia'
import { useRequestLoadingStore } from '../../stores/requestLoading'
import { clearCache, getCache, setCache } from './cache'
import { tokenStorage } from './token'

export interface ApiEnvelope<T> { code?: number; message?: string; msg?: string; data: T; success?: boolean }
export interface RequestOptions extends AxiosRequestConfig {
  /** 同一 method + url + 参数只会发出一次网络请求，默认开启。 */ dedupe?: boolean
  /** 路由切换时是否保留此请求，默认 false。 */ keepAlive?: boolean
  /** 是否纳入全局 loading 计数，默认 true。 */ loading?: boolean
  /** 内存缓存时长（毫秒），0 表示不缓存。 */ cacheTTL?: number
  /** 同时写入 localStorage 的持久化缓存。 */ persistentCache?: boolean
  /** 失败重试次数；仅网络错误和 5xx 会重试。 */ retry?: number
  /** 是否跳过业务状态码校验。 */ rawResponse?: boolean
  /** 是否不携带 Authorization。 */ skipAuth?: boolean
}

type InternalOptions = RequestOptions & { __loadingStarted?: boolean; __retried?: number; __refreshed?: boolean; __cacheKey?: string }
type ErrorHandler = (message: string, error?: unknown) => void
const client: AxiosInstance = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/api', timeout: 15_000 })
const refreshClient = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/api', timeout: 15_000 })
const inFlight = new Map<string, Promise<unknown>>()
const controllers = new Map<string, { controller: AbortController; keepAlive: boolean }>()
let refreshPromise: Promise<string> | null = null
let onError: ErrorHandler = (message) => window.dispatchEvent(new CustomEvent('http-error', { detail: message }))

/** 将对象稳定序列化，保证 {a:1,b:2} 与 {b:2,a:1} 是同一个请求签名。 */
function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  return `{${Object.keys(value as Record<string, unknown>).sort().map((key) => `${JSON.stringify(key)}:${stableStringify((value as Record<string, unknown>)[key])}`).join(',')}}`
}
function requestKey(config: RequestOptions) { return `${(config.method || 'get').toLowerCase()}:${config.url || ''}:${stableStringify(config.params)}:${stableStringify(config.data)}` }
function loadingStore() { return getActivePinia() ? useRequestLoadingStore() : null }
function startLoading(config: InternalOptions) { if (config.loading !== false && !config.__loadingStarted) { loadingStore()?.start(); config.__loadingStarted = true } }
function endLoading(config?: InternalOptions) { if (config?.loading !== false && config?.__loadingStarted) { loadingStore()?.end(); config.__loadingStarted = false } }
function messageOf(error: unknown) {
  const response = (error as AxiosError<ApiEnvelope<unknown>>).response
  if (!response) return '网络连接异常，请检查网络后重试'
  return response.data?.message || response.data?.msg || ({ 401: '登录已失效，请重新登录', 403: '暂无此操作权限', 404: '请求的资源不存在', 500: '服务异常，请稍后重试' }[response.status] || '请求失败，请稍后重试')
}
function shouldRetry(error: AxiosError, config: InternalOptions) { return !error.response || error.response.status >= 500 ? (config.__retried || 0) < (config.retry || 0) : false }
function sleep(ms: number) { return new Promise((resolve) => setTimeout(resolve, ms)) }

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise
  refreshPromise = refreshClient.post<ApiEnvelope<{ accessToken: string; refreshToken?: string }>>('/auth/refresh', { refreshToken: tokenStorage.getRefreshToken() })
    .then((response) => {
      const result = response.data
      if (result.code !== undefined && result.code !== 0 && result.code !== 200) throw new Error(result.message || '刷新登录状态失败')
      tokenStorage.set(result.data.accessToken, result.data.refreshToken)
      return result.data.accessToken
    }).finally(() => { refreshPromise = null })
  return refreshPromise
}

client.interceptors.request.use((config) => {
  const options = config as InternalOptions
  if (!options.skipAuth) { const token = tokenStorage.getAccessToken(); if (token) config.headers.Authorization = `Bearer ${token}` }
  startLoading(options)
  return config
})
client.interceptors.response.use(
  (response: AxiosResponse) => {
    const config = response.config as InternalOptions
    endLoading(config)
    const body = response.data as ApiEnvelope<unknown>
    if (!config.rawResponse && body && typeof body === 'object' && ('code' in body || 'success' in body)) {
      if (body.success === false || (body.code !== undefined && body.code !== 0 && body.code !== 200)) return Promise.reject(new Error(body.message || body.msg || '业务处理失败'))
      return body.data as any
    }
    return body as any
  },
  async (error: AxiosError<ApiEnvelope<unknown>>) => {
    const config = (error.config || {}) as InternalOptions
    // 401 只刷新一次；多个并发 401 共享 refreshPromise，避免刷新风暴。
    if (error.response?.status === 401 && !config.__refreshed && !config.skipAuth) {
      try { await refreshAccessToken(); config.__refreshed = true; return client.request(config) } catch { tokenStorage.clear() }
    }
    if (shouldRetry(error, config)) { config.__retried = (config.__retried || 0) + 1; await sleep(400 * config.__retried); return client.request(config) }
    endLoading(config)
    if (error.code !== 'ERR_CANCELED') onError(messageOf(error), error)
    return Promise.reject(error)
  }
)

async function request<T>(options: RequestOptions): Promise<T> {
  const config: InternalOptions = { method: 'get', dedupe: true, ...options }
  const key = requestKey(config); config.__cacheKey = key
  if (config.cacheTTL && ['get', 'head'].includes((config.method || 'get').toLowerCase())) {
    const cached = getCache<T>(key, config.persistentCache)
    if (cached !== undefined) return cached
  }
  if (config.dedupe !== false && inFlight.has(key)) return inFlight.get(key) as Promise<T>
  // 外部 signal 优先；未传 signal 的请求由平台托管，路由切换时可统一取消。
  if (!config.signal) { const controller = new AbortController(); config.signal = controller.signal; controllers.set(key, { controller, keepAlive: Boolean(config.keepAlive) }) }
  const promise = client.request<ApiEnvelope<T>, T>(config).then((data) => {
    if (config.cacheTTL) setCache(key, data, config.cacheTTL, config.persistentCache)
    return data
  }).finally(() => { inFlight.delete(key); controllers.delete(key) })
  if (config.dedupe !== false) inFlight.set(key, promise)
  return promise
}

/** 路由切换或组件卸载时调用；keepAlive 请求不会被取消。 */
export function cancelAllRequests(reason = '页面已切换') {
  controllers.forEach(({ controller, keepAlive }, key) => {
    if (!keepAlive) { controller.abort(reason); controllers.delete(key); inFlight.delete(key) }
  })
}
export function clearRequestCache() { clearCache() }
export function setRequestErrorHandler(handler: ErrorHandler) { onError = handler }

type Http = {
  request<T>(options: RequestOptions): Promise<T>
  get<T>(url: string, options?: Omit<RequestOptions, 'url' | 'method'>): Promise<T>
  delete<T>(url: string, options?: Omit<RequestOptions, 'url' | 'method'>): Promise<T>
  post<T>(url: string, data?: unknown, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>): Promise<T>
  put<T>(url: string, data?: unknown, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>): Promise<T>
}
function byMethod(method: Method) { return <T>(url: string, dataOrOptions?: unknown, maybeOptions?: RequestOptions) => method === 'get' || method === 'delete' ? request<T>({ ...(dataOrOptions as RequestOptions), url, method }) : request<T>({ ...(maybeOptions || {}), url, method, data: dataOrOptions }) }
export const http: Http = { request, get: byMethod('get') as Http['get'], delete: byMethod('delete') as Http['delete'], post: byMethod('post') as Http['post'], put: byMethod('put') as Http['put'] }
