import { get, del } from '@/utils/request'

export const listOperlog = (query?: object) => get('/monitor/operlog/list', query)
export const delOperlog = (operId: number | string) => del(`/monitor/operlog/${operId}`)
export const cleanOperlog = () => del('/monitor/operlog/clean')
