import { get, del } from '@/utils/request'

export const listOnline = (query?: object) => get('/monitor/online/list', query)
export const forceLogout = (tokenId: string) => del(`/monitor/online/${tokenId}`)
