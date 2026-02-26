import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tag, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, CaretRightOutlined, FileTextOutlined } from '@ant-design/icons'
import { listJob, getJob, addJob, updateJob, delJob, runJob } from '@/api/monitor/job'
import RightToolbar from '@/components/RightToolbar'
import { useDict } from '@/hooks'
import DictTag from '@/components/DictTag'

export default function JobPage() {
  const dicts = useDict('sys_job_status', 'sys_job_group')
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()

  const fetchList = async () => { setLoading(true); try { const res = (await listJob(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleAdd = () => { form.resetFields(); form.setFieldsValue({ misfirePolicy: '1', concurrent: '1', status: '0' }); setTitle('添加任务'); setOpen(true) }
  const handleEdit = async (row: any) => { form.resetFields(); setTitle('修改任务'); const res = (await getJob(row.jobId)) as any; form.setFieldsValue(res.data); setOpen(true) }
  const handleSubmit = async () => { const values = await form.validateFields(); if (values.jobId) { await updateJob(values); message.success('修改成功') } else { await addJob(values); message.success('新增成功') } setOpen(false); fetchList() }
  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除任务编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delJob(ids.join(',')); message.success('删除成功'); fetchList() } }) }
  const handleRun = (row: any) => { Modal.confirm({ title: '提示', content: `确认执行一次「${row.jobName}」吗？`, onOk: async () => { await runJob(row.jobId, row.jobGroup); message.success('执行成功') } }) }

  const columns: TableColumnsType = [
    { title: '任务编号', dataIndex: 'jobId', width: 80 },
    { title: '任务名称', dataIndex: 'jobName' },
    { title: '任务组名', dataIndex: 'jobGroup', width: 100, render: (v: string) => <DictTag options={dicts['sys_job_group'] || []} value={v} /> },
    { title: '调用目标', dataIndex: 'invokeTarget', ellipsis: true },
    { title: 'cron 表达式', dataIndex: 'cronExpression', width: 140 },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => v === '0' ? <Tag color="green">正常</Tag> : <Tag color="red">暂停</Tag> },
    {
      title: '操作', width: 200,
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip>
          <Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.jobId])} /></Tooltip>
          <Tooltip title="执行一次"><Button type="link" size="small" icon={<CaretRightOutlined />} onClick={() => handleRun(row)} /></Tooltip>
          <Tooltip title="调度日志"><Button type="link" size="small" icon={<FileTextOutlined />} onClick={() => navigate(`/monitor/job-log/${row.jobId}`)} /></Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="jobName" label="任务名称"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="jobGroup" label="任务组名"><Select placeholder="选择" allowClear style={{ width: 120 }} options={(dicts['sys_job_group'] || []).map((d) => ({ label: d.label, value: d.value }))} /></Form.Item><Form.Item name="status" label="状态"><Select placeholder="状态" allowClear style={{ width: 120 }} options={[{ label: '正常', value: '0' }, { label: '暂停', value: '1' }]} /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button><Button icon={<FileTextOutlined />} onClick={() => navigate('/monitor/job-log')}>日志</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="jobId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 1000 }} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} width={640} destroyOnClose>
        <Form form={form} layout="vertical"><Form.Item name="jobId" hidden><Input /></Form.Item><Form.Item name="jobName" label="任务名称" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="jobGroup" label="任务组名"><Select options={(dicts['sys_job_group'] || []).map((d) => ({ label: d.label, value: d.value }))} /></Form.Item><Form.Item name="invokeTarget" label="调用目标" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="cronExpression" label="cron 表达式" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="misfirePolicy" label="执行策略"><Select options={[{ label: '立即执行', value: '1' }, { label: '执行一次', value: '2' }, { label: '放弃执行', value: '3' }]} /></Form.Item><Form.Item name="concurrent" label="是否并发"><Select options={[{ label: '允许', value: '0' }, { label: '禁止', value: '1' }]} /></Form.Item><Form.Item name="status" label="状态"><Select options={[{ label: '正常', value: '0' }, { label: '暂停', value: '1' }]} /></Form.Item></Form>
      </Modal>
    </div>
  )
}
