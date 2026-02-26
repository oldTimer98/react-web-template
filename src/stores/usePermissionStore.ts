import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { getRouters } from '@/api/menu'
import type { MenuRoute } from '@/types/router'

interface PermissionState {
  menus: MenuRoute[]
  fetchMenus: () => Promise<MenuRoute[]>
  resetMenus: () => void
}

export const usePermissionStore = create<PermissionState>()(
  devtools(
    (set) => ({
      menus: [],

      fetchMenus: async () => {
        const res = await getRouters()
        const menus = res.data ?? []
        set({ menus })
        return menus
      },

      resetMenus: () => set({ menus: [] }),
    }),
    { name: 'permission-store' },
  ),
)
