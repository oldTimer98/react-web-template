import { get, del } from '@/utils/request'

export const listJobLog = (query?: object) => get('/monitor/jobLog/list', query)
export const delJobLog = (jobLogId: number | string) => del(`/monitor/jobLog/${jobLogId}`)
export const cleanJobLog = () => del('/monitor/jobLog/clean')
