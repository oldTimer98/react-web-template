import { get, post, put, del } from '@/utils/request'

export const listNotice = (query?: object) => get('/system/notice/list', query)
export const getNotice = (noticeId: number) => get(`/system/notice/${noticeId}`)
export const addNotice = (data: object) => post('/system/notice', data)
export const updateNotice = (data: object) => put('/system/notice', data)
export const delNotice = (noticeId: number | string) => del(`/system/notice/${noticeId}`)
