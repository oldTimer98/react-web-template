import { useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import type { MenuProps } from 'antd'
import {
  DashboardOutlined,
  SettingOutlined,
  UserOutlined,
  TeamOutlined,
  MenuOutlined,
  UnorderedListOutlined,
  ProfileOutlined,
  SafetyOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  FileTextOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import { useAppStore } from '@/stores/useAppStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { usePermissionStore } from '@/stores/usePermissionStore'
import type { MenuRoute } from '@/types/router'

const { Sider } = Layout

const ICON_MAP: Record<string, React.ReactNode> = {
  dashboard: <DashboardOutlined />,
  system: <SettingOutlined />,
  user: <UserOutlined />,
  peoples: <TeamOutlined />,
  'tree-table': <MenuOutlined />,
  tree: <MenuOutlined />,
  list: <UnorderedListOutlined />,
  post: <ProfileOutlined />,
  dict: <DatabaseOutlined />,
  edit: <FileTextOutlined />,
  log: <FileTextOutlined />,
  monitor: <DesktopOutlined />,
  online: <TeamOutlined />,
  job: <SafetyOutlined />,
  server: <DesktopOutlined />,
  logininfor: <FileTextOutlined />,
  druid: <DatabaseOutlined />,
  tool: <ToolOutlined />,
  build: <ToolOutlined />,
  code: <ToolOutlined />,
  swagger: <FileTextOutlined />,
  guide: <ProfileOutlined />,
  message: <FileTextOutlined />,
  email: <FileTextOutlined />,
  validCode: <SafetyOutlined />,
  documentation: <FileTextOutlined />,
  redis: <DatabaseOutlined />,
  'redis-list': <DatabaseOutlined />,
  config: <SettingOutlined />,
  role: <SafetyOutlined />,
  dept: <TeamOutlined />,
  menu: <MenuOutlined />,
  notice: <FileTextOutlined />,
  operlog: <FileTextOutlined />,
  cache: <DatabaseOutlined />,
}

function getIcon(iconName?: string) {
  if (!iconName) return null
  return ICON_MAP[iconName] || <MenuOutlined />
}

function buildMenuItems(menus: MenuRoute[], parentPath = ''): MenuProps['items'] {
  return menus
    .filter((m) => !m.hidden)
    .map((menu) => {
      const fullPath = menu.path.startsWith('/')
        ? menu.path
        : `${parentPath}/${menu.path}`.replace(/\/+/g, '/')

      if (menu.children?.length) {
        const visibleChildren = menu.children.filter((c) => !c.hidden)
        if (visibleChildren.length === 1 && !menu.alwaysShow) {
          const child = visibleChildren[0]
          const childPath = child.path.startsWith('/')
            ? child.path
            : `${fullPath}/${child.path}`.replace(/\/+/g, '/')
          return {
            key: childPath,
            icon: getIcon(child.meta?.icon || menu.meta?.icon),
            label: child.meta?.title || menu.meta?.title,
          }
        }
        return {
          key: fullPath,
          icon: getIcon(menu.meta?.icon),
          label: menu.meta?.title,
          children: buildMenuItems(visibleChildren, fullPath),
        }
      }
      return {
        key: fullPath,
        icon: getIcon(menu.meta?.icon),
        label: menu.meta?.title,
      }
    })
}

export default function Sidebar() {
  const collapsed = useAppStore((s) => s.collapsed)
  const title = useAppStore((s) => s.title)
  const sideTheme = useSettingsStore((s) => s.sideTheme)
  const sidebarLogo = useSettingsStore((s) => s.sidebarLogo)
  const menus = usePermissionStore((s) => s.menus)
  const navigate = useNavigate()
  const location = useLocation()

  const isDark = sideTheme === 'theme-dark'

  const menuItems = useMemo(() => {
    if (menus.length === 0) {
      return [{ key: '/index', icon: <DashboardOutlined />, label: '首页' }]
    }
    return buildMenuItems(menus)
  }, [menus])

  const selectedKeys = useMemo(() => [location.pathname], [location.pathname])

  const openKeys = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    const keys: string[] = []
    let path = ''
    for (const part of parts) {
      path += `/${part}`
      keys.push(path)
    }
    return keys
  }, [location.pathname])

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key.startsWith('http')) {
      window.open(key, '_blank')
      return
    }
    navigate(key)
  }

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      width={210}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 10,
        background: isDark ? undefined : '#fff',
        borderRight: isDark ? undefined : '1px solid #f0f0f0',
      }}
      theme={isDark ? 'dark' : 'light'}
    >
      {sidebarLogo && (
        <div
          className="flex items-center justify-center h-[50px] cursor-pointer gap-2 px-4"
          style={{
            color: isDark ? '#fff' : '#333',
            borderBottom: isDark ? '1px solid rgba(255,255,255,.1)' : '1px solid #f0f0f0',
          }}
          onClick={() => navigate('/')}
        >
          <img src="/vite.svg" alt="logo" style={{ width: 28, height: 28 }} />
          {!collapsed && (
            <span className="text-base font-semibold truncate">{title}</span>
          )}
        </div>
      )}
      <Menu
        theme={isDark ? 'dark' : 'light'}
        mode="inline"
        selectedKeys={selectedKeys}
        defaultOpenKeys={openKeys}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderRight: 'none' }}
      />
    </Sider>
  )
}
