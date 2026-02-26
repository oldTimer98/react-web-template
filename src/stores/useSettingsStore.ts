import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import defaultSettings from '@/settings'

interface SettingsState {
  theme: string
  sideTheme: 'theme-dark' | 'theme-light'
  showSettings: boolean
  tagsView: boolean
  fixedHeader: boolean
  sidebarLogo: boolean
  dynamicTitle: boolean
  footerContent: string
  changeSetting: (key: string, value: unknown) => void
}

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      (set) => ({
        theme: '#1677ff',
        sideTheme: defaultSettings.sideTheme,
        showSettings: defaultSettings.showSettings,
        tagsView: defaultSettings.tagsView,
        fixedHeader: defaultSettings.fixedHeader,
        sidebarLogo: defaultSettings.sidebarLogo,
        dynamicTitle: defaultSettings.dynamicTitle,
        footerContent: defaultSettings.footerContent,

        changeSetting: (key, value) => set((s) => ({ ...s, [key]: value })),
      }),
      { name: 'settings-store' },
    ),
    { name: 'settings-store' },
  ),
)
