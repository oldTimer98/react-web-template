import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, SyncOutlined } from '@ant-design/icons'
import { listConfig, getConfig, addConfig, updateConfig, delConfig, refreshCache } from '@/api/system/config'
import RightToolbar from '@/components/RightToolbar'
import { parseTime } from '@/utils/ruoyi'

export default function ConfigPage() {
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

  const fetchList = async () => { setLoading(true); try { const res = (await listConfig(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleAdd = () => { form.resetFields(); form.setFieldsValue({ configType: 'Y' }); setTitle('添加参数'); setOpen(true) }
  const handleEdit = async (row: any) => { form.resetFields(); setTitle('修改参数'); const res = (await getConfig(row.configId)) as any; form.setFieldsValue(res.data); setOpen(true) }
  const handleSubmit = async () => { const values = await form.validateFields(); if (values.configId) { await updateConfig(values); message.success('修改成功') } else { await addConfig(values); message.success('新增成功') } setOpen(false); fetchList() }
  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除参数编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delConfig(ids.join(',')); message.success('删除成功'); fetchList() } }) }

  const columns: TableColumnsType = [
    { title: '参数主键', dataIndex: 'configId', width: 80 },
    { title: '参数名称', dataIndex: 'configName' },
    { title: '参数键名', dataIndex: 'configKey', ellipsis: true },
    { title: '参数键值', dataIndex: 'configValue', width: 120 },
    { title: '系统内置', dataIndex: 'configType', width: 80, render: (v: string) => v === 'Y' ? '是' : '否' },
    { title: '备注', dataIndex: 'remark', ellipsis: true },
    { title: '创建时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    { title: '操作', width: 160, render: (_: any, row: any) => (<Space><Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip><Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.configId])} /></Tooltip></Space>) },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="configName" label="参数名称"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="configKey" label="参数键名"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="configType" label="系统内置"><Select placeholder="选择" allowClear style={{ width: 120 }} options={[{ label: '是', value: 'Y' }, { label: '否', value: 'N' }]} /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button><Button icon={<SyncOutlined />} onClick={async () => { await refreshCache(); message.success('刷新成功') }}>刷新缓存</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="configId" loading={loading} columns={columns} dataSource={data} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical"><Form.Item name="configId" hidden><Input /></Form.Item><Form.Item name="configName" label="参数名称" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="configKey" label="参数键名" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="configValue" label="参数键值" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="configType" label="系统内置"><Select options={[{ label: '是', value: 'Y' }, { label: '否', value: 'N' }]} /></Form.Item><Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item></Form>
      </Modal>
    </div>
  )
}
