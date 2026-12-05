import axios from 'axios'
import { ElMessage } from 'element-plus'
import { getToken, clearAuth } from './auth'
import mockAdapter from '@/mock/adapter'

const useMock = import.meta.env.VITE_USE_MOCK === 'true'

const service = axios.create({
  baseURL: '/api',
  timeout: 15000,
  // 后端就绪后，将 .env 中 VITE_USE_MOCK 置为 false 即可切换为真实请求
  adapter: useMock ? mockAdapter : undefined
})

service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

service.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const message =
      error.response?.data?.message || error.message || '网络请求异常，请稍后重试'

    const requestUrl = error.config?.url || error.response?.config?.url || ''
    const isLoginRequest = requestUrl.includes('/auth/login')
    if (status === 401 && !isLoginRequest && getToken()) {
      clearAuth()
      ElMessage.error('登录状态已失效，请重新登录')
      window.location.href = '/login'
    } else {
      ElMessage.error(message)
    }
    return Promise.reject(new Error(message))
  }
)

export default service
