import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tooltip, Tag, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import { listNotice, getNotice, addNotice, updateNotice, delNotice } from '@/api/system/notice'
import RightToolbar from '@/components/RightToolbar'
import { parseTime } from '@/utils/ruoyi'

export default function NoticePage() {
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

  const fetchList = async () => { setLoading(true); try { const res = (await listNotice(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleAdd = () => { form.resetFields(); form.setFieldsValue({ noticeType: '1', status: '0' }); setTitle('添加公告'); setOpen(true) }
  const handleEdit = async (row: any) => { form.resetFields(); setTitle('修改公告'); const res = (await getNotice(row.noticeId)) as any; form.setFieldsValue(res.data); setOpen(true) }
  const handleSubmit = async () => { const values = await form.validateFields(); if (values.noticeId) { await updateNotice(values); message.success('修改成功') } else { await addNotice(values); message.success('新增成功') } setOpen(false); fetchList() }
  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除公告编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delNotice(ids.join(',')); message.success('删除成功'); fetchList() } }) }

  const columns: TableColumnsType = [
    { title: '序号', dataIndex: 'noticeId', width: 60 },
    { title: '公告标题', dataIndex: 'noticeTitle' },
    { title: '公告类型', dataIndex: 'noticeType', width: 100, render: (v: string) => v === '1' ? <Tag color="orange">通知</Tag> : <Tag color="green">公告</Tag> },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => v === '0' ? <Tag color="green">正常</Tag> : <Tag color="red">关闭</Tag> },
    { title: '创建者', dataIndex: 'createBy', width: 100 },
    { title: '创建时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    { title: '操作', width: 160, render: (_: any, row: any) => (<Space><Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip><Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.noticeId])} /></Tooltip></Space>) },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="noticeTitle" label="公告标题"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="createBy" label="操作人员"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="noticeType" label="类型"><Select placeholder="公告类型" allowClear style={{ width: 120 }} options={[{ label: '通知', value: '1' }, { label: '公告', value: '2' }]} /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="noticeId" loading={loading} columns={columns} dataSource={data} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} width={640} destroyOnClose>
        <Form form={form} layout="vertical"><Form.Item name="noticeId" hidden><Input /></Form.Item><Form.Item name="noticeTitle" label="公告标题" rules={[{ required: true }]}><Input /></Form.Item><Form.Item name="noticeType" label="公告类型"><Select options={[{ label: '通知', value: '1' }, { label: '公告', value: '2' }]} /></Form.Item><Form.Item name="noticeContent" label="内容"><Input.TextArea rows={6} /></Form.Item><Form.Item name="status" label="状态"><Select options={[{ label: '正常', value: '0' }, { label: '关闭', value: '1' }]} /></Form.Item></Form>
      </Modal>
    </div>
  )
}
