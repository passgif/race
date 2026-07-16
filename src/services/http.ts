/** 兼容旧引用：业务层统一从 '@/services/http'（或本文件）导入。 */
export { http as default, http, cancelAllRequests, clearRequestCache, setRequestErrorHandler } from './request'
export type { RequestOptions, ApiEnvelope } from './request'
