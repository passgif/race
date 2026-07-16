import { defineStore } from 'pinia'

/** 所有需要展示遮罩的请求共用一个计数器，天然支持并发请求。 */
export const useRequestLoadingStore = defineStore('requestLoading', {
  state: () => ({ count: 0 }),
  getters: { loading: (state) => state.count > 0 },
  actions: {
    start() { this.count += 1 },
    end() { this.count = Math.max(0, this.count - 1) },
    reset() { this.count = 0 }
  }
})
