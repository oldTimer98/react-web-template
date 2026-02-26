import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button, Card, Form, Input, InputNumber, Modal, Select, Space, Table, Tooltip, Tag, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { listData, getData, addData, updateData, delData } from '@/api/system/dict/data'
import RightToolbar from '@/components/RightToolbar'
import { useDict } from '@/hooks'
import { parseTime } from '@/utils/ruoyi'

export default function DictDataPage() {
  const { dictType } = useParams()
  const navigate = useNavigate()
  const dicts = useDict('sys_normal_disable')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10, dictType })
  const [showSearch, setShowSearch] = useState(true)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()

  const fetchList = async () => {
    setLoading(true)
    try { const res = (await listData(query)) as any; setData(res.rows || []); setTotal(res.total || 0) }
    finally { setLoading(false) }
  }
  useEffect(() => { fetchList() }, [query])

  const handleAdd = () => { form.resetFields(); form.setFieldsValue({ dictType, dictSort: 0, status: '0' }); setTitle('添加字典数据'); setOpen(true) }
  const handleEdit = async (row: any) => { form.resetFields(); setTitle('修改字典数据'); const res = (await getData(row.dictCode)) as any; form.setFieldsValue(res.data); setOpen(true) }
  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (values.dictCode) { await updateData(values); message.success('修改成功') } else { await addData(values); message.success('新增成功') }
    setOpen(false); fetchList()
  }
  const handleDelete = (ids: React.Key[]) => {
    Modal.confirm({ title: '提示', content: `确认删除字典编码为「${ids.join(',')}」的数据项？`, onOk: async () => { await delData(ids.join(',')); message.success('删除成功'); fetchList() } })
  }

  const columns: TableColumnsType = [
    { title: '字典编码', dataIndex: 'dictCode', width: 80 },
    { title: '字典标签', dataIndex: 'dictLabel' },
    { title: '字典键值', dataIndex: 'dictValue', width: 100 },
    { title: '排序', dataIndex: 'dictSort', width: 60 },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => v === '0' ? <Tag color="green">正常</Tag> : <Tag color="red">停用</Tag> },
    { title: '备注', dataIndex: 'remark', ellipsis: true },
    { title: '创建时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    {
      title: '操作', width: 160,
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip>
          <Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.dictCode])} /></Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}>
            <Form.Item name="dictLabel" label="字典标签"><Input placeholder="请输入" allowClear /></Form.Item>
            <Form.Item name="status" label="状态"><Select placeholder="状态" allowClear style={{ width: 120 }} options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} /></Form.Item>
            <Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10, dictType }) }}>重置</Button></Space></Form.Item>
          </Form>
        </Card>
      )}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/system/dict')}>返回</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
            <Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button>
          </Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="dictCode" loading={loading} columns={columns} dataSource={data}
          rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
          pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }}
        />
      </Card>
      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="dictCode" hidden><Input /></Form.Item>
          <Form.Item name="dictType" label="字典类型"><Input disabled /></Form.Item>
          <Form.Item name="dictLabel" label="数据标签" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="dictValue" label="数据键值" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="dictSort" label="显示排序"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="listClass" label="回显样式">
            <Select options={[{ label: '默认', value: 'default' }, { label: '主要', value: 'primary' }, { label: '成功', value: 'success' }, { label: '信息', value: 'info' }, { label: '警告', value: 'warning' }, { label: '危险', value: 'danger' }]} />
          </Form.Item>
          <Form.Item name="status" label="状态"><Select options={[{ label: '正常', value: '0' }, { label: '停用', value: '1' }]} /></Form.Item>
          <Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
