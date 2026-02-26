import { get, del } from '@/utils/request'

export const listLogininfor = (query?: object) => get('/monitor/logininfor/list', query)
export const delLogininfor = (infoId: number | string) => del(`/monitor/logininfor/${infoId}`)
export const unlockLogininfor = (userName: string) => get(`/monitor/logininfor/unlock/${userName}`)
export const cleanLogininfor = () => del('/monitor/logininfor/clean')
