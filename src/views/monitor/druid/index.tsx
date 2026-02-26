import { Card, Result } from 'antd'
import { DatabaseOutlined } from '@ant-design/icons'

export default function DruidPage() {
  return (
    <Card bordered={false}>
      <Result
        icon={<DatabaseOutlined style={{ color: '#1677ff' }} />}
        title="数据监控"
        subTitle="当前后端使用 Prisma ORM，不支持 Druid 数据监控面板"
      />
    </Card>
  )
}
