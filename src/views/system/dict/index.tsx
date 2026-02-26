import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, SyncOutlined } from '@ant-design/icons'
import { listType, getType, addType, updateType, delType, refreshCache } from '@/api/system/dict/type'
import RightToolbar from '@/components/RightToolbar'
import DictTag from '@/components/DictTag'
import { useDict } from '@/hooks'
import { parseTime } from '@/utils/ruoyi'

export default function DictPage() {
  const dicts = useDict('sys_normal_disable')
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

  const fetchList = async () => {
    setLoading(true)
    try { const res = (await listType(query)) as any; setData(res.rows || []); setTotal(res.total || 0) }
    finally { setLoading(false) }
  }
  useEffect(() => { fetchList() }, [query])

  const handleAdd = () => { form.resetFields(); form.setFieldsValue({ status: '0' }); setTitle('添加字典类型'); setOpen(true) }
  const handleEdit = async (row: any) => { form.resetFields(); setTitle('修改字典类型'); const res = (await getType(row.dictId)) as any; form.setFieldsValue(res.data); setOpen(true) }
  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (values.dictId) { await updateType(values); message.success('修改成功') } else { await addType(values); message.success('新增成功') }
    setOpen(false); fetchList()
  }
  const handleDelete = (ids: React.Key[]) => {
    Modal.confirm({ title: '提示', content: `确认删除字典编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delType(ids.join(',')); message.success('删除成功'); fetchList() } })
  }
  const handleRefreshCache = async () => { await refreshCache(); message.success('刷新成功') }

  const columns: TableColumnsType = [
    { title: '字典编号', dataIndex: 'dictId', width: 80 },
    { title: '字典名称', dataIndex: 'dictName' },
    { title: '字典类型', dataIndex: 'dictType', render: (v: string) => <Button type="link" size="small" onClick={() => navigate(`/system/dict-data/index/${v}`)}>{v}</Button> },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => <DictTag options={dicts['sys_normal_disable'] || []} value={v} /> },
    { title: '备注', dataIndex: 'remark', ellipsis: true },
    { title: '创建时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    {
      title: '操作', width: 160,
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip>
          <Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.dictId])} /></Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}>
            <Form.Item name="dictName" label="字典名称"><Input placeholder="请输入" allowClear /></Form.Item>
            <Form.Item name="dictType" label="字典类型"><Input placeholder="请输入" allowClear /></Form.Item>
            <Form.Item name="status" label="状态"><Select placeholder="状态" allowClear style={{ width: 120 }} options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} /></Form.Item>
            <Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item>
          </Form>
        </Card>
      )}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
            <Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button>
            <Button icon={<SyncOutlined />} onClick={handleRefreshCache}>刷新缓存</Button>
          </Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="dictId" loading={loading} columns={columns} dataSource={data}
          rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
          pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }}
        />
      </Card>
      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="dictId" hidden><Input /></Form.Item>
          <Form.Item name="dictName" label="字典名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="dictType" label="字典类型" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} /></Form.Item>
          <Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
