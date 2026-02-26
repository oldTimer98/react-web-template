import { Space, Tooltip, Button } from 'antd'
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'

interface RightToolbarProps {
  showSearch?: boolean
  onToggleSearch?: () => void
  onRefresh?: () => void
}

export default function RightToolbar({ showSearch = true, onToggleSearch, onRefresh }: RightToolbarProps) {
  return (
    <Space>
      <Tooltip title={showSearch ? '隐藏搜索' : '显示搜索'}>
        <Button
          type={showSearch ? 'primary' : 'default'}
          icon={<SearchOutlined />}
          onClick={onToggleSearch}
          ghost={showSearch}
        />
      </Tooltip>
      <Tooltip title="刷新列表">
        <Button icon={<ReloadOutlined />} onClick={onRefresh} />
      </Tooltip>
    </Space>
  )
}
