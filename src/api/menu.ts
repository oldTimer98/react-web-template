import { get } from '@/utils/request'
import type { MenuRoute } from '@/types/router'

export function getRouters() {
  return get<MenuRoute[]>('/getRouters')
}
