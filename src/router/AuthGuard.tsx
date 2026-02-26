import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Spin } from 'antd'
import { useUserStore } from '@/stores/useUserStore'
import { usePermissionStore } from '@/stores/usePermissionStore'
import { getToken } from '@/utils/auth'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

const WHITE_LIST = ['/login', '/register']

interface AuthGuardProps {
  children: ReactNode
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const roles = useUserStore((s) => s.roles)
  const getUserInfo = useUserStore((s) => s.getUserInfo)
  const fetchMenus = usePermissionStore((s) => s.fetchMenus)
  const [ready, setReady] = useState(false)
  const fetchingRef = useRef(false)

  useEffect(() => {
    NProgress.start()
    const token = getToken()

    const run = async () => {
      if (token) {
        if (location.pathname === '/login') {
          navigate('/', { replace: true })
          NProgress.done()
          return
        }

        if (roles.length === 0 && !fetchingRef.current) {
          fetchingRef.current = true
          try {
            await getUserInfo()
            await fetchMenus()
            setReady(true)
          } catch {
            useUserStore.getState().resetUser()
            navigate(`/login?redirect=${location.pathname}`, { replace: true })
          } finally {
            fetchingRef.current = false
            NProgress.done()
          }
          return
        }

        setReady(true)
        NProgress.done()
      } else {
        if (WHITE_LIST.includes(location.pathname)) {
          setReady(true)
          NProgress.done()
          return
        }
        navigate(`/login?redirect=${location.pathname}`, { replace: true })
        NProgress.done()
      }
    }

    run()
  }, [location.pathname])

  if (!ready) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  return <>{children}</>
}
