import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { UserInfo } from '@/types/user'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { login as loginApi, getInfo as getInfoApi, logout as logoutApi } from '@/api/login'

interface UserState {
  token: string | undefined
  userInfo: UserInfo | null
  roles: string[]
  permissions: string[]

  login: (data: {
    username: string
    password: string
    code: string
    uuid: string
  }) => Promise<void>
  getUserInfo: () => Promise<{ roles: string[]; permissions: string[] }>
  logout: () => Promise<void>
  resetUser: () => void
}

export const useUserStore = create<UserState>()(
  devtools(
    (set) => ({
      token: getToken(),
      userInfo: null,
      roles: [],
      permissions: [],

      login: async (data) => {
        const res = await loginApi(data)
        const token = res.token ?? res.data?.token
        if (token) {
          setToken(token)
          set({ token })
        }
      },

      getUserInfo: async () => {
        const res = await getInfoApi()
        const { user, roles, permissions } = res.data
        set({ userInfo: user, roles, permissions })
        return { roles, permissions }
      },

      logout: async () => {
        try {
          await logoutApi()
        } finally {
          removeToken()
          set({ token: undefined, userInfo: null, roles: [], permissions: [] })
        }
      },

      resetUser: () => {
        removeToken()
        set({ token: undefined, userInfo: null, roles: [], permissions: [] })
      },
    }),
    { name: 'user-store' },
  ),
)

export function getStoreToken() {
  return useUserStore.getState().token
}
