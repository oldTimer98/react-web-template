import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { CloseOutlined, ReloadOutlined, CloseCircleOutlined, VerticalRightOutlined, VerticalLeftOutlined } from '@ant-design/icons'
import { useTagsViewStore, type TagView } from '@/stores/useTagsViewStore'
import { usePermissionStore } from '@/stores/usePermissionStore'
import type { MenuRoute } from '@/types/router'
import './tags-view.scss'

function findMenuTitle(menus: MenuRoute[], path: string): string | undefined {
  for (const menu of menus) {
    const menuPath = menu.path.startsWith('/') ? menu.path : `/${menu.path}`
    if (menu.children?.length) {
      for (const child of menu.children) {
        const childPath = child.path.startsWith('/')
          ? child.path
          : `${menuPath}/${child.path}`.replace(/\/+/g, '/')
        if (childPath === path) return child.meta?.title
      }
      const found = findMenuTitle(menu.children, path)
      if (found) return found
    }
    if (menuPath === path) return menu.meta?.title
  }
  return undefined
}

export default function TagsView() {
  const navigate = useNavigate()
  const location = useLocation()
  const menus = usePermissionStore((s) => s.menus)
  const { visitedViews, addView, delView, delOtherViews, delLeftViews, delRightViews, delAllViews } =
    useTagsViewStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [contextTag, setContextTag] = useState<string | null>(null)

  const handleOpenChange = (path: string, open: boolean) => {
    setContextTag(open ? path : null)
  }

  useEffect(() => {
    const path = location.pathname
    if (path === '/' || path === '/login') return
    const title = path === '/index' ? '首页' : findMenuTitle(menus, path) || path.split('/').pop() || path
    addView({ path, title })
  }, [location.pathname, menus])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const active = el.querySelector('.tags-view-item.active') as HTMLElement
    if (active) {
      active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }, [location.pathname])

  const handleClose = (path: string) => {
    const remaining = delView(path)
    if (location.pathname === path) {
      const last = remaining[remaining.length - 1]
      navigate(last?.path || '/index')
    }
  }

  const handleClick = (view: TagView) => {
    navigate(view.path)
  }

  const getContextMenuItems = (path: string): MenuProps['items'] => [
    {
      key: 'refresh',
      icon: <ReloadOutlined />,
      label: '刷新页面',
      onClick: () => navigate(0),
    },
    {
      key: 'closeOther',
      icon: <CloseCircleOutlined />,
      label: '关闭其他',
      onClick: () => delOtherViews(path),
    },
    {
      key: 'closeLeft',
      icon: <VerticalRightOutlined />,
      label: '关闭左侧',
      onClick: () => delLeftViews(path),
    },
    {
      key: 'closeRight',
      icon: <VerticalLeftOutlined />,
      label: '关闭右侧',
      onClick: () => delRightViews(path),
    },
    {
      key: 'closeAll',
      icon: <CloseCircleOutlined />,
      label: '全部关闭',
      onClick: () => {
        delAllViews()
        navigate('/index')
      },
    },
  ]

  return (
    <div className="tags-view-container">
      <div className="tags-view-wrapper" ref={scrollRef}>
        {visitedViews.map((tag) => (
          <Dropdown
            key={tag.path}
            menu={{ items: getContextMenuItems(tag.path) }}
            trigger={['contextMenu']}
            open={contextTag === tag.path}
            onOpenChange={(open) => handleOpenChange(tag.path, open)}
            destroyOnHidden
          >
            <span
              className={`tags-view-item ${location.pathname === tag.path ? 'active' : ''}`}
              onClick={() => handleClick(tag)}
            >
              <span className="tags-view-item__title">{tag.title}</span>
              {!tag.affix && (
                <CloseOutlined
                  className="tags-view-item__close"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleClose(tag.path)
                  }}
                />
              )}
            </span>
          </Dropdown>
        ))}
      </div>
    </div>
  )
}
