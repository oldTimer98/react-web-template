import { get, post, put, del } from '@/utils/request'

export const listTable = (query?: object) => get('/tool/gen/list', query)
export const listDbTable = (query?: object) => get('/tool/gen/db/list', query)
export const getGenTable = (tableId: number) => get(`/tool/gen/${tableId}`)
export const updateGenTable = (data: object) => put('/tool/gen', data)
export const importTable = (data: object) => post('/tool/gen/importTable', undefined, { params: data })
export const createTable = (data: object) => post('/tool/gen/createTable', undefined, { params: data })
export const previewTable = (tableId: number) => get(`/tool/gen/preview/${tableId}`)
export const delTable = (tableId: number | string) => del(`/tool/gen/${tableId}`)
export const genCode = (tableName: string) => get(`/tool/gen/genCode/${tableName}`)
export const synchDb = (tableName: string) => get(`/tool/gen/synchDb/${tableName}`)
