import { useEffect } from 'react'
import { Layout, Dropdown, Avatar, Space, Breadcrumb, Modal } from 'antd'
import type { MenuProps } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from '@ant-design/icons'
import { useState, useCallback, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAppStore } from '@/stores/useAppStore'
import { useUserStore } from '@/stores/useUserStore'
import { usePermissionStore } from '@/stores/usePermissionStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import type { MenuRoute } from '@/types/router'

const { Header } = Layout

function buildBreadcrumbMap(menus: MenuRoute[], parentPath = '', result: Record<string, string> = {}) {
  for (const menu of menus) {
    const fullPath = menu.path.startsWith('/')
      ? menu.path
      : `${parentPath}/${menu.path}`.replace(/\/+/g, '/')
    if (menu.meta?.title) {
      result[fullPath] = menu.meta.title
    }
    if (menu.children?.length) {
      buildBreadcrumbMap(menu.children, fullPath, result)
    }
  }
  return result
}

export default function HeaderBar() {
  const collapsed = useAppStore((s) => s.collapsed)
  const toggleCollapsed = useAppStore((s) => s.toggleCollapsed)
  const userInfo = useUserStore((s) => s.userInfo)
  const logoutAction = useUserStore((s) => s.logout)
  const menus = usePermissionStore((s) => s.menus)
  const dynamicTitle = useSettingsStore((s) => s.dynamicTitle)
  const navigate = useNavigate()
  const location = useLocation()
  const [isFullscreen, setIsFullscreen] = useState(false)

  const breadcrumbMap = useMemo(() => {
    const map: Record<string, string> = { '/index': '首页' }
    buildBreadcrumbMap(menus, '', map)
    return map
  }, [menus])

  useEffect(() => {
    if (!dynamicTitle) return
    const parts = location.pathname.split('/').filter(Boolean)
    let path = ''
    let title = ''
    for (const part of parts) {
      path += `/${part}`
      if (breadcrumbMap[path]) title = breadcrumbMap[path]
    }
    const appTitle = import.meta.env.VITE_APP_TITLE || 'RuoYi 管理系统'
    document.title = title ? `${title} - ${appTitle}` : appTitle
  }, [location.pathname, breadcrumbMap, dynamicTitle])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }, [])

  const handleLogout = useCallback(() => {
    Modal.confirm({
      title: '提示',
      content: '确定注销并退出系统吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        await logoutAction()
        navigate('/login', { replace: true })
      },
    })
  }, [logoutAction, navigate])

  const dropdownItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/user/profile'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  const breadcrumbItems = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    const items: { title: string }[] = []
    let path = ''
    for (const part of parts) {
      path += `/${part}`
      const title = breadcrumbMap[path] || part
      items.push({ title })
    }
    return items
  }, [location.pathname, breadcrumbMap])

  return (
    <Header
      style={{
        padding: '0 16px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 50,
        lineHeight: '50px',
        boxShadow: '0 1px 4px rgba(0,21,41,.08)',
        position: 'sticky',
        top: 0,
        zIndex: 9,
      }}
    >
      <Space>
        <span className="cursor-pointer text-lg leading-none" onClick={toggleCollapsed}>
          {collapsed ? <MenuUnfoldOutlined className='text-[16px]' /> : <MenuFoldOutlined className='text-[16px]' />}
        </span>
        <Breadcrumb items={breadcrumbItems} />
      </Space>

      <Space size={16}>
        <span className="cursor-pointer text-base" onClick={toggleFullscreen}>
          {isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
        </span>
        <Dropdown menu={{ items: dropdownItems }} placement="bottomRight">
          <Space className="cursor-pointer">
            <Avatar size="small" icon={<UserOutlined />} src={userInfo?.avatar} />
            <span className="text-sm">{userInfo?.nickName || '管理员'}</span>
          </Space>
        </Dropdown>
      </Space>
    </Header>
  )
}
