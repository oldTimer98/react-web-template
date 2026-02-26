import { get, post, put, del } from '@/utils/request'

export const listMenu = (query?: object) => get('/system/menu/list', query)
export const getMenu = (menuId: number) => get(`/system/menu/${menuId}`)
export const treeselect = () => get('/system/menu/treeselect')
export const roleMenuTreeselect = (roleId: number) => get(`/system/menu/roleMenuTreeselect/${roleId}`)
export const addMenu = (data: object) => post('/system/menu', data)
export const updateMenu = (data: object) => put('/system/menu', data)
export const delMenu = (menuId: number) => del(`/system/menu/${menuId}`)
