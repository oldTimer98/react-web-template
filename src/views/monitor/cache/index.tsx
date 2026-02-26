import { useEffect, useState } from 'react'
import { Card, Col, Descriptions, Row, Spin, Statistic } from 'antd'
import { DatabaseOutlined } from '@ant-design/icons'
import { getCache } from '@/api/monitor/cache'

export default function CachePage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    getCache().then((res) => setData(res.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><Spin size="large" /></div>
  if (!data) return <div className="text-center py-20 text-gray-400">暂无数据</div>

  const info = data.info || {}
  const dbSize = data.dbSize || 0
  const commandStats = data.commandStats || []

  return (
    <div className="flex flex-col gap-4">
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="基本信息" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Redis 版本">{info.redis_version}</Descriptions.Item>
              <Descriptions.Item label="运行模式">{info.redis_mode === 'standalone' ? '单机' : '集群'}</Descriptions.Item>
              <Descriptions.Item label="端口">{info.tcp_port}</Descriptions.Item>
              <Descriptions.Item label="已连接客户端">{info.connected_clients}</Descriptions.Item>
              <Descriptions.Item label="运行时间(天)">{info.uptime_in_days}</Descriptions.Item>
              <Descriptions.Item label="已使用内存">{info.used_memory_human}</Descriptions.Item>
              <Descriptions.Item label="使用CPU">{info.used_cpu_user_children}</Descriptions.Item>
              <Descriptions.Item label="AOF是否开启">{info.aof_enabled === '0' ? '否' : '是'}</Descriptions.Item>
              <Descriptions.Item label="RDB最后保存">{info.rdb_last_save_time}</Descriptions.Item>
              <Descriptions.Item label="网络入口/出口">{info.instantaneous_input_kbps}kps / {info.instantaneous_output_kbps}kps</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card size="small" className="h-full">
            <div className="flex flex-col items-center justify-center h-full gap-6 py-8">
              <Statistic title="Key 数量" value={dbSize} prefix={<DatabaseOutlined />} />
              <Card title="命令统计" size="small" style={{ width: '100%' }}>
                {commandStats.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {commandStats.slice(0, 20).map((item: any) => (
                      <span key={item.name} className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded">
                        {item.name}: {item.value}
                      </span>
                    ))}
                  </div>
                ) : <span className="text-gray-400">暂无数据</span>}
              </Card>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
