import { Card, Result } from 'antd'
import { ToolOutlined } from '@ant-design/icons'

export default function BuildPage() {
  return (
    <Card bordered={false}>
      <Result
        icon={<ToolOutlined style={{ color: '#1677ff' }} />}
        title="表单构建"
        subTitle="在线表单设计器功能暂未集成，敬请期待"
      />
    </Card>
  )
}
