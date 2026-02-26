import { useEffect, useState } from 'react'
import { Card, Col, Descriptions, Progress, Row, Spin } from 'antd'
import { getServer } from '@/api/monitor/server'

export default function ServerPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    getServer().then((res) => setData(res.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><Spin size="large" /></div>
  if (!data) return <div className="text-center py-20 text-gray-400">暂无数据</div>

  const cpu = data.cpu || {}
  const mem = data.mem || {}
  const sys = data.sys || {}
  const jvm = data.jvm || {}
  const sysFiles = data.sysFiles || []

  return (
    <div className="flex flex-col gap-4">
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="CPU" size="small">
            <div className="flex items-center justify-center py-4">
              <Progress type="dashboard" percent={Number(cpu.used || 0)} format={(p) => `${p?.toFixed(1)}%`} />
            </div>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="核心数">{cpu.cpuNum}</Descriptions.Item>
              <Descriptions.Item label="用户使用率">{cpu.used}%</Descriptions.Item>
              <Descriptions.Item label="系统使用率">{cpu.sys}%</Descriptions.Item>
              <Descriptions.Item label="空闲率">{cpu.free}%</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="内存" size="small">
            <div className="flex items-center justify-center py-4">
              <Progress type="dashboard" percent={Number(mem.usage || 0)} format={(p) => `${p?.toFixed(1)}%`} status={Number(mem.usage) > 80 ? 'exception' : 'normal'} />
            </div>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="总内存">{mem.total} GB</Descriptions.Item>
              <Descriptions.Item label="已使用">{mem.used} GB</Descriptions.Item>
              <Descriptions.Item label="剩余">{mem.free} GB</Descriptions.Item>
              <Descriptions.Item label="使用率">{mem.usage}%</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="服务器信息" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="服务器名称">{sys.computerName}</Descriptions.Item>
              <Descriptions.Item label="操作系统">{sys.osName}</Descriptions.Item>
              <Descriptions.Item label="服务器IP">{sys.computerIp}</Descriptions.Item>
              <Descriptions.Item label="系统架构">{sys.osArch}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Node.js 信息" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Node版本">{jvm.version}</Descriptions.Item>
              <Descriptions.Item label="启动时间">{jvm.startTime}</Descriptions.Item>
              <Descriptions.Item label="运行时长">{jvm.runTime}</Descriptions.Item>
              <Descriptions.Item label="安装路径">{jvm.home}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
      {sysFiles.length > 0 && (
        <Card title="磁盘状态" size="small">
          <table className="w-full text-sm">
            <thead><tr className="border-b"><th className="p-2 text-left">盘符</th><th className="p-2 text-left">文件系统</th><th className="p-2 text-right">总大小</th><th className="p-2 text-right">可用大小</th><th className="p-2 text-right">已用大小</th><th className="p-2 text-right">已用百分比</th></tr></thead>
            <tbody>{sysFiles.map((f: any, i: number) => (<tr key={i} className="border-b"><td className="p-2">{f.dirName}</td><td className="p-2">{f.sysTypeName}</td><td className="p-2 text-right">{f.total}</td><td className="p-2 text-right">{f.free}</td><td className="p-2 text-right">{f.used}</td><td className="p-2 text-right">{f.usage}%</td></tr>))}</tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
