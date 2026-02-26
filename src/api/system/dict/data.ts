import { get, post, put, del } from '@/utils/request'

export const listData = (query?: object) => get('/system/dict/data/list', query)
export const getData = (dictCode: number) => get(`/system/dict/data/${dictCode}`)
export const getDicts = (dictType: string) => get(`/system/dict/data/type/${dictType}`)
export const addData = (data: object) => post('/system/dict/data', data)
export const updateData = (data: object) => put('/system/dict/data', data)
export const delData = (dictCode: number | string) => del(`/system/dict/data/${dictCode}`)
