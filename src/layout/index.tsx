import { Suspense, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Layout, Spin } from 'antd'
import Sidebar from './components/Sidebar'
import HeaderBar from './components/HeaderBar'
import TagsView from './components/TagsView'
import { useAppStore } from '@/stores/useAppStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import AuthGuard from '@/router/AuthGuard'

const { Content } = Layout

const WIDTH = 992

export default function AdminLayout() {
  const collapsed = useAppStore((s) => s.collapsed)
  const setCollapsed = useAppStore((s) => s.setCollapsed)
  const tagsView = useSettingsStore((s) => s.tagsView)
  const sidebarWidth = collapsed ? 80 : 210

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < WIDTH) {
        setCollapsed(true)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [setCollapsed])

  return (
    <AuthGuard>
      <Layout className="min-h-screen">
        <Sidebar />
        <Layout style={{ marginLeft: sidebarWidth, transition: 'margin-left 0.2s' }}>
          <HeaderBar />
          {tagsView && <TagsView />}
          <Content
            style={{
              margin: 16,
              padding: 20,
              background: '#fff',
              borderRadius: 8,
              minHeight: tagsView ? 'calc(100vh - 132px)' : 'calc(100vh - 98px)',
            }}
          >
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center">
                  <Spin size="large" />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </Content>
        </Layout>
      </Layout>
    </AuthGuard>
  )
}
