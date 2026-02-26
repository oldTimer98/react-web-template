import { get, post, put, del } from '@/utils/request'

export const listPost = (query?: object) => get('/system/post/list', query)
export const getPost = (postId: number) => get(`/system/post/${postId}`)
export const addPost = (data: object) => post('/system/post', data)
export const updatePost = (data: object) => put('/system/post', data)
export const delPost = (postId: number | string) => del(`/system/post/${postId}`)
