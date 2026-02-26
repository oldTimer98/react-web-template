import { get, post, put, del } from '@/utils/request'

export const listConfig = (query?: object) => get('/system/config/list', query)
export const getConfig = (configId: number) => get(`/system/config/${configId}`)
export const getConfigKey = (configKey: string) => get(`/system/config/configKey/${configKey}`)
export const addConfig = (data: object) => post('/system/config', data)
export const updateConfig = (data: object) => put('/system/config', data)
export const delConfig = (configId: number | string) => del(`/system/config/${configId}`)
export const refreshCache = () => del('/system/config/refreshCache')
