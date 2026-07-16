const ACCESS_TOKEN = 'pmo:access-token'
const REFRESH_TOKEN = 'pmo:refresh-token'

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN),
  set(accessToken: string, refreshToken?: string) {
    localStorage.setItem(ACCESS_TOKEN, accessToken)
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN, refreshToken)
  },
  clear() { localStorage.removeItem(ACCESS_TOKEN); localStorage.removeItem(REFRESH_TOKEN) }
}
