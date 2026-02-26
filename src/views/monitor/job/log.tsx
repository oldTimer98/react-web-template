import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tag, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { DeleteOutlined, SearchOutlined, ClearOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { listJobLog, delJobLog, cleanJobLog } from '@/api/monitor/jobLog'
import RightToolbar from '@/components/RightToolbar'
import { parseTime } from '@/utils/ruoyi'

export default function JobLogPage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10, jobId })
  const [showSearch, setShowSearch] = useState(true)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [detailOpen, setDetailOpen] = useState(false)
  const [detail, setDetail] = useState<any>(null)
  const [searchForm] = Form.useForm()

  const fetchList = async () => { setLoading(true); try { const res = (await listJobLog(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除调度日志编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delJobLog(ids.join(',')); message.success('删除成功'); fetchList() } }) }
  const handleClean = () => { Modal.confirm({ title: '提示', content: '确认清空所有调度日志？', onOk: async () => { await cleanJobLog(); message.success('清空成功'); fetchList() } }) }

  const columns: TableColumnsType = [
    { title: '日志编号', dataIndex: 'jobLogId', width: 80 },
    { title: '任务名称', dataIndex: 'jobName' },
    { title: '任务组名', dataIndex: 'jobGroup', width: 100 },
    { title: '调用目标', dataIndex: 'invokeTarget', ellipsis: true },
    { title: '日志信息', dataIndex: 'jobMessage', ellipsis: true },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => v === '0' ? <Tag color="green">成功</Tag> : <Tag color="red">失败</Tag> },
    { title: '执行时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    { title: '操作', width: 80, render: (_: any, row: any) => <Button type="link" size="small" onClick={() => { setDetail(row); setDetailOpen(true) }}>详细</Button> },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="jobName" label="任务名称"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="status" label="状态"><Select placeholder="状态" allowClear style={{ width: 120 }} options={[{ label: '成功', value: '0' }, { label: '失败', value: '1' }]} /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10, jobId }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/monitor/job')}>返回</Button><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button><Button danger icon={<ClearOutlined />} onClick={handleClean}>清空</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="jobLogId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 1000 }} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
      <Modal title="调度日志详情" open={detailOpen} onCancel={() => setDetailOpen(false)} footer={null} width={600}>
        {detail && (<div className="flex flex-col gap-2"><p><b>日志编号：</b>{detail.jobLogId}</p><p><b>任务名称：</b>{detail.jobName}</p><p><b>调用目标：</b>{detail.invokeTarget}</p><p><b>日志信息：</b>{detail.jobMessage}</p><p><b>异常信息：</b>{detail.exceptionInfo || '无'}</p><p><b>执行时间：</b>{parseTime(detail.createTime)}</p></div>)}
      </Modal>
    </div>
  )
}
