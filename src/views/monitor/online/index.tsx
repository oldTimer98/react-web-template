import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Space, Table, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import { listOnline, forceLogout } from '@/api/monitor/online'
import RightToolbar from '@/components/RightToolbar'
import { parseTime } from '@/utils/ruoyi'

export default function OnlinePage() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [searchForm] = Form.useForm()

  const fetchList = async () => { setLoading(true); try { const res = (await listOnline(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleForceLogout = (row: any) => {
    Modal.confirm({ title: '提示', content: `确认强退「${row.userName}」吗？`, onOk: async () => { await forceLogout(row.tokenId); message.success('强退成功'); fetchList() } })
  }

  const columns: TableColumnsType = [
    { title: '序号', width: 60, render: (_: any, __: any, i: number) => i + 1 },
    { title: '会话编号', dataIndex: 'tokenId', ellipsis: true, width: 200 },
    { title: '登录名称', dataIndex: 'userName' },
    { title: '部门名称', dataIndex: 'deptName' },
    { title: '主机', dataIndex: 'ipaddr', width: 140 },
    { title: '登录地点', dataIndex: 'loginLocation' },
    { title: '浏览器', dataIndex: 'browser', width: 100 },
    { title: '操作系统', dataIndex: 'os', width: 120 },
    { title: '登录时间', dataIndex: 'loginTime', width: 160, render: (v: string) => parseTime(v) },
    { title: '操作', width: 80, render: (_: any, row: any) => <Tooltip title="强退"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleForceLogout(row)} /></Tooltip> },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="ipaddr" label="登录地址"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="userName" label="用户名称"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex justify-end mb-4"><RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} /></div>
        <Table rowKey="tokenId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 1200 }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
    </div>
  )
}
