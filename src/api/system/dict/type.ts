import { get, post, put, del } from '@/utils/request'

export const listType = (query?: object) => get('/system/dict/type/list', query)
export const getType = (dictId: number) => get(`/system/dict/type/${dictId}`)
export const addType = (data: object) => post('/system/dict/type', data)
export const updateType = (data: object) => put('/system/dict/type', data)
export const delType = (dictId: number | string) => del(`/system/dict/type/${dictId}`)
export const refreshCache = () => del('/system/dict/type/refreshCache')
export const optionselect = () => get('/system/dict/type/optionselect')
