import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

interface AppState {
  collapsed: boolean
  title: string
  toggleCollapsed: () => void
  setCollapsed: (v: boolean) => void
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        collapsed: false,
        title: import.meta.env.VITE_APP_TITLE || 'RuoYi 管理系统',

        toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
        setCollapsed: (collapsed) => set({ collapsed }),
      }),
      { name: 'app-store' },
    ),
    { name: 'app-store' },
  ),
)
