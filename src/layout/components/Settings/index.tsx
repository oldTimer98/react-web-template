import { Drawer, Switch, Divider, ColorPicker, Tooltip } from 'antd'
import { SettingOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { useSettingsStore } from '@/stores/useSettingsStore'

export default function SettingsPanel() {
  const [open, setOpen] = useState(false)
  const { theme, sideTheme, tagsView, fixedHeader, sidebarLogo, dynamicTitle, showSettings, changeSetting } =
    useSettingsStore()

  if (!showSettings) return null

  return (
    <>
      <div
        className="fixed right-0 top-1/2 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-l-lg"
        style={{ background: theme, transform: 'translateY(-50%)' }}
        onClick={() => setOpen(true)}
      >
        <SettingOutlined style={{ color: '#fff', fontSize: 20 }} spin />
      </div>

      <Drawer title="系统布局配置" placement="right" open={open} onClose={() => setOpen(false)} width={300}>
        <Divider>主题颜色</Divider>
        <div className="flex justify-center">
          <ColorPicker
            value={theme}
            onChange={(_, hex) => changeSetting('theme', hex)}
            presets={[
              {
                label: '推荐',
                colors: ['#1677ff', '#722ed1', '#13c2c2', '#52c41a', '#eb2f96', '#faad14', '#2f54eb'],
              },
            ]}
          />
        </div>

        <Divider>侧边栏主题</Divider>
        <div className="flex justify-center gap-4">
          <Tooltip title="暗色侧边栏">
            <div
              className="flex h-12 w-16 cursor-pointer items-end justify-center overflow-hidden rounded-md border-2"
              style={{ borderColor: sideTheme === 'theme-dark' ? theme : '#ddd' }}
              onClick={() => changeSetting('sideTheme', 'theme-dark')}
            >
              <div className="flex h-full w-full">
                <div className="h-full w-5" style={{ background: '#001529' }} />
                <div className="flex-1 bg-gray-100" />
              </div>
            </div>
          </Tooltip>
          <Tooltip title="亮色侧边栏">
            <div
              className="flex h-12 w-16 cursor-pointer items-end justify-center overflow-hidden rounded-md border-2"
              style={{ borderColor: sideTheme === 'theme-light' ? theme : '#ddd' }}
              onClick={() => changeSetting('sideTheme', 'theme-light')}
            >
              <div className="flex h-full w-full">
                <div className="h-full w-5 bg-white border-r border-gray-200" />
                <div className="flex-1 bg-gray-100" />
              </div>
            </div>
          </Tooltip>
        </div>

        <Divider>系统配置</Divider>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span>开启 TagsView</span>
            <Switch checked={tagsView} onChange={(v) => changeSetting('tagsView', v)} />
          </div>
          <div className="flex items-center justify-between">
            <span>固定 Header</span>
            <Switch checked={fixedHeader} onChange={(v) => changeSetting('fixedHeader', v)} />
          </div>
          <div className="flex items-center justify-between">
            <span>侧边栏 Logo</span>
            <Switch checked={sidebarLogo} onChange={(v) => changeSetting('sidebarLogo', v)} />
          </div>
          <div className="flex items-center justify-between">
            <span>动态标题</span>
            <Switch checked={dynamicTitle} onChange={(v) => changeSetting('dynamicTitle', v)} />
          </div>
        </div>
      </Drawer>
    </>
  )
}
