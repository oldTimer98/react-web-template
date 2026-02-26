import { get, post, put, del } from '@/utils/request'

export const listJob = (query?: object) => get('/monitor/job/list', query)
export const getJob = (jobId: number) => get(`/monitor/job/${jobId}`)
export const addJob = (data: object) => post('/monitor/job', data)
export const updateJob = (data: object) => put('/monitor/job', data)
export const delJob = (jobId: number | string) => del(`/monitor/job/${jobId}`)
export const changeJobStatus = (jobId: number, status: string) => put('/monitor/job/changeStatus', { jobId, status })
export const runJob = (jobId: number, jobGroup: string) => put('/monitor/job/run', { jobId, jobGroup })
