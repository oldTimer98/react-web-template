import { get, post, put, del } from '@/utils/request'

export const listDept = (query?: object) => get('/system/dept/list', query)
export const listDeptExcludeChild = (deptId: number) => get(`/system/dept/list/exclude/${deptId}`)
export const getDept = (deptId: number) => get(`/system/dept/${deptId}`)
export const addDept = (data: object) => post('/system/dept', data)
export const updateDept = (data: object) => put('/system/dept', data)
export const delDept = (deptId: number) => del(`/system/dept/${deptId}`)
