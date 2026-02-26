import axios, { AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { message, Modal } from 'antd'
import type { ApiResponse } from '@/types/api'
import { getToken, removeToken } from '@/utils/auth'
import { logRequest, logResponse, logError } from './log'

let isReloginShowing = false

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/dev-api',
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 15000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' },
})

instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  logRequest(config)
  return config
})

const ERROR_CODE: Record<number | string, string> = {
  401: '认证失败，无法访问系统资源',
  403: '当前操作没有权限',
  404: '访问资源不存在',
  500: '服务器内部错误',
  default: '系统未知错误，请反馈给管理员',
}

instance.interceptors.response.use(
  (response: AxiosResponse) => {
    logResponse(response)

    if (
      response.request.responseType === 'blob' ||
      response.request.responseType === 'arraybuffer'
    ) {
      return response.data
    }

    const res = response.data as ApiResponse
    const code = res.code ?? 200
    const msg = res.msg || res.message || ERROR_CODE[code] || ERROR_CODE['default']

    if (code === 401) {
      if (!isReloginShowing) {
        isReloginShowing = true
        Modal.confirm({
          title: '系统提示',
          content: '登录状态已过期，您可以继续留在该页面，或者重新登录',
          okText: '重新登录',
          cancelText: '取消',
          onOk: () => {
            isReloginShowing = false
            removeToken()
            window.location.href = '/login'
          },
          onCancel: () => {
            isReloginShowing = false
          },
        })
      }
      return Promise.reject(new Error('无效的会话，或者会话已过期，请重新登录。'))
    }

    if (code === 500) {
      message.error(msg)
      return Promise.reject(new Error(msg))
    }

    if (code === 601) {
      message.warning(msg)
      return Promise.reject(new Error(msg))
    }

    if (code !== 200) {
      message.error(msg)
      return Promise.reject(new Error(msg))
    }

    return Promise.resolve(res)
  },
  (error: AxiosError) => {
    logError(error)
    let msg = error.message
    if (msg === 'Network Error') {
      msg = '后端接口连接异常'
    } else if (msg.includes('timeout')) {
      msg = '系统接口请求超时'
    } else if (msg.includes('Request failed with status code')) {
      msg = '系统接口' + msg.substring(msg.length - 3) + '异常'
    }
    message.error(msg)
    return Promise.reject(error)
  },
)

export function get<T = unknown>(url: string, params?: object, config?: AxiosRequestConfig) {
  return instance.get<unknown, ApiResponse<T>>(url, { params, ...config })
}

export function post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) {
  return instance.post<unknown, ApiResponse<T>>(url, data, config)
}

export function put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) {
  return instance.put<unknown, ApiResponse<T>>(url, data, config)
}

export function del<T = unknown>(url: string, config?: AxiosRequestConfig) {
  return instance.delete<unknown, ApiResponse<T>>(url, config)
}

export { instance as axiosInstance }
export default instance
