import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tag, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { DeleteOutlined, SearchOutlined, ClearOutlined, UnlockOutlined } from '@ant-design/icons'
import { listLogininfor, delLogininfor, cleanLogininfor, unlockLogininfor } from '@/api/monitor/logininfor'
import RightToolbar from '@/components/RightToolbar'
import { parseTime } from '@/utils/ruoyi'

export default function LogininforPage() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [searchForm] = Form.useForm()

  const fetchList = async () => { setLoading(true); try { const res = (await listLogininfor(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除登录日志编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delLogininfor(ids.join(',')); message.success('删除成功'); fetchList() } }) }
  const handleClean = () => { Modal.confirm({ title: '提示', content: '确认清空所有登录日志？', onOk: async () => { await cleanLogininfor(); message.success('清空成功'); fetchList() } }) }
  const handleUnlock = (row: any) => { Modal.confirm({ title: '提示', content: `确认解锁「${row.userName}」吗？`, onOk: async () => { await unlockLogininfor(row.userName); message.success('解锁成功') } }) }

  const columns: TableColumnsType = [
    { title: '访问编号', dataIndex: 'infoId', width: 80 },
    { title: '用户名称', dataIndex: 'userName' },
    { title: '登录地址', dataIndex: 'ipaddr', width: 140 },
    { title: '登录地点', dataIndex: 'loginLocation' },
    { title: '浏览器', dataIndex: 'browser', width: 100 },
    { title: '操作系统', dataIndex: 'os', width: 120 },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => v === '0' ? <Tag color="green">成功</Tag> : <Tag color="red">失败</Tag> },
    { title: '操作信息', dataIndex: 'msg', ellipsis: true },
    { title: '登录时间', dataIndex: 'loginTime', width: 160, render: (v: string) => parseTime(v) },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="ipaddr" label="登录地址"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="userName" label="用户名称"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="status" label="状态"><Select placeholder="状态" allowClear style={{ width: 120 }} options={[{ label: '成功', value: '0' }, { label: '失败', value: '1' }]} /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button><Button danger icon={<ClearOutlined />} onClick={handleClean}>清空</Button><Button icon={<UnlockOutlined />} disabled={selectedRowKeys.length !== 1} onClick={() => handleUnlock(data.find((d) => d.infoId === selectedRowKeys[0]))}>解锁</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="infoId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 1100 }} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
    </div>
  )
}
