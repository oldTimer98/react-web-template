import { get, post, put, del } from '@/utils/request'
import { parseStrEmpty } from '@/utils/ruoyi'

export const listUser = (query?: object) => get('/system/user/list', query)
export const getUser = (userId?: number | string) => get(`/system/user/${parseStrEmpty(userId as string)}`)
export const addUser = (data: object) => post('/system/user', data)
export const updateUser = (data: object) => put('/system/user', data)
export const delUser = (userId: number | string) => del(`/system/user/${userId}`)
export const resetUserPwd = (userId: number, password: string) => put('/system/user/resetPwd', { userId, password })
export const changeUserStatus = (userId: number, status: string) => put('/system/user/changeStatus', { userId, status })
export const getUserProfile = () => get('/system/user/profile')
export const updateUserProfile = (data: object) => put('/system/user/profile', data)
export const updateUserPwd = (oldPassword: string, newPassword: string) => put('/system/user/profile/updatePwd', { oldPassword, newPassword })
export const uploadAvatar = (data: FormData) => post('/system/user/profile/avatar', data, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
export const getAuthRole = (userId: number) => get(`/system/user/authRole/${userId}`)
export const updateAuthRole = (data: object) => put('/system/user/authRole', undefined, { params: data })
export const deptTreeSelect = () => get('/system/user/deptTree')
