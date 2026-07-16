# 请求层使用说明

请求入口是 `src/services/http.ts`。业务代码只使用导出的 `http`，不要直接创建 Axios 实例；这样才能获得去重、缓存、取消和统一错误处理。

```ts
import { http } from '@/services/http'

interface Project { id: string; name: string }

// GET：返回值已是后端 data 内的数据，不需要 res.data.data。
export const getProjects = (page: number) =>
  http.get<{ list: Project[]; total: number }>('/projects', {
    params: { page, pageSize: 20 },
    cacheTTL: 60_000,          // 1 分钟内优先使用内存缓存
    persistentCache: true      // 同时写入 localStorage，刷新页面仍可复用
  })

// 相同参数的两次调用共享同一个进行中的 Promise，只发出一次网络请求。
const [first, second] = await Promise.all([getProjects(1), getProjects(1)])

// POST：默认不缓存；网络异常或 5xx 最多重试 2 次。
await http.post('/projects', { name: '研发效能平台' }, { retry: 2 })

// 对于轮询、埋点等不应被路由切换中断的请求：
await http.post('/metrics/report', payload, { keepAlive: true, loading: false })
```

## 后端返回格式

默认兼容以下格式，并自动返回最内层 `data`：

```ts
{ code: 0, message: 'ok', data: { /* 业务数据 */ } }
// 或 { code: 200, data: ... }、{ success: true, data: ... }
```

如果接口本身返回文件流或不遵循此格式，传入 `rawResponse: true`：

```ts
const blob = await http.get<Blob>('/reports/export', {
  responseType: 'blob', rawResponse: true, loading: false
})
```

## Token 与无感续登

登录成功后保存令牌：

```ts
import { tokenStorage } from '@/services/request/token'
tokenStorage.set(loginResult.accessToken, loginResult.refreshToken)
```

请求层会自动加入 `Authorization: Bearer <accessToken>`。遇到 401 时，所有请求共用一次 `POST /auth/refresh` 刷新；刷新成功后自动重放原请求。请按实际后端接口修改 `src/services/request/index.ts` 中的刷新 URL 和字段。刷新失败会清除本地 Token 并触发全局错误提示，业务方可在错误处理器中跳转登录页。

## 可选的全局错误处理

应用已挂载 `RequestNotice.vue`，默认展示错误浮层。若使用 Element Plus、Ant Design Vue 等组件库，在 `main.ts` 中替换为自己的消息组件：

```ts
import { setRequestErrorHandler } from '@/services/http'
setRequestErrorHandler((message) => ElMessage.error(message))
```

## 工作机制

- **拦截器与统一返回**：自动附带 Token，处理 HTTP/业务错误并剥离 `data`。
- **Loading**：`requestLoading` Pinia Store 使用计数器，N 个并发请求结束前始终保持加载；单接口可传 `loading: false` 关闭。
- **重复请求**：稳定序列化 `method + url + params + data` 生成键；默认共享同一进行中 Promise。传 `dedupe: false` 可绕过。
- **取消**：请求由 `AbortController` 托管，路由守卫中自动取消未完成请求，避免旧响应污染新页面。
- **重试**：仅网络故障和 5xx 重试，延迟为 400ms、800ms……避免对 4xx 和业务错误重复提交。
- **缓存**：`cacheTTL` 开启内存缓存；`persistentCache: true` 再写本地存储。缓存带过期时间，可调用 `clearRequestCache()` 清空。
- **安全**：Token 不拼在每个业务接口中；敏感登录/刷新接口用 `skipAuth: true`。

> `keepAlive` 适合跨路由的上报请求；路由守卫会保留该类请求。
