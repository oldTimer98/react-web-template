import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tag, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { DeleteOutlined, SearchOutlined, ClearOutlined } from '@ant-design/icons'
import { listOperlog, delOperlog, cleanOperlog } from '@/api/monitor/operlog'
import RightToolbar from '@/components/RightToolbar'
import { useDict } from '@/hooks'
import DictTag from '@/components/DictTag'
import { parseTime } from '@/utils/ruoyi'

export default function OperlogPage() {
  const dicts = useDict('sys_oper_type', 'sys_common_status')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [detailOpen, setDetailOpen] = useState(false)
  const [detail, setDetail] = useState<any>(null)
  const [searchForm] = Form.useForm()

  const fetchList = async () => { setLoading(true); try { const res = (await listOperlog(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除操作日志编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delOperlog(ids.join(',')); message.success('删除成功'); fetchList() } }) }
  const handleClean = () => { Modal.confirm({ title: '提示', content: '确认清空所有操作日志？', onOk: async () => { await cleanOperlog(); message.success('清空成功'); fetchList() } }) }

  const columns: TableColumnsType = [
    { title: '日志编号', dataIndex: 'operId', width: 80 },
    { title: '系统模块', dataIndex: 'title' },
    { title: '操作类型', dataIndex: 'businessType', width: 100, render: (v: string) => <DictTag options={dicts['sys_oper_type'] || []} value={v} /> },
    { title: '请求方式', dataIndex: 'requestMethod', width: 90 },
    { title: '操作人员', dataIndex: 'operName', width: 100 },
    { title: '操作地址', dataIndex: 'operIp', width: 140 },
    { title: '操作状态', dataIndex: 'status', width: 80, render: (v: number) => v === 0 ? <Tag color="green">成功</Tag> : <Tag color="red">失败</Tag> },
    { title: '操作时间', dataIndex: 'operTime', width: 160, render: (v: string) => parseTime(v) },
    { title: '操作', width: 120, render: (_: any, row: any) => (<Space><Tooltip title="详情"><Button type="link" size="small" onClick={() => { setDetail(row); setDetailOpen(true) }}>详细</Button></Tooltip><Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.operId])} /></Tooltip></Space>) },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="title" label="系统模块"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="operName" label="操作人员"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="status" label="状态"><Select placeholder="状态" allowClear style={{ width: 120 }} options={[{ label: '成功', value: '0' }, { label: '失败', value: '1' }]} /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button><Button danger icon={<ClearOutlined />} onClick={handleClean}>清空</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="operId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 1100 }} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
      <Modal title="操作日志详情" open={detailOpen} onCancel={() => setDetailOpen(false)} footer={null} width={700}>
        {detail && (<div className="flex flex-col gap-2"><p><b>操作模块：</b>{detail.title}</p><p><b>请求地址：</b>{detail.operUrl}</p><p><b>请求方式：</b>{detail.requestMethod}</p><p><b>操作方法：</b>{detail.method}</p><p><b>请求参数：</b><code className="text-xs break-all">{detail.operParam}</code></p><p><b>返回参数：</b><code className="text-xs break-all">{detail.jsonResult}</code></p><p><b>操作时间：</b>{parseTime(detail.operTime)}</p></div>)}
      </Modal>
    </div>
  )
}
