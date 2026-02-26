import { get, post } from '@/utils/request'
import type { LoginResult, UserInfoResult, CaptchaResult } from '@/types/user'

export function login(data: { username: string; password: string; code: string; uuid: string }) {
  return post<LoginResult>('/login', data)
}

export function getInfo() {
  return get<UserInfoResult>('/getInfo')
}

export function logout() {
  return post('/logout')
}

export function getCaptchaImage() {
  return get<CaptchaResult>('/captchaImage')
}
