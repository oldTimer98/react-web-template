import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, InputNumber, Modal, Select, Space, Table, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import { listDept, getDept, addDept, updateDept, delDept } from '@/api/system/dept'
import RightToolbar from '@/components/RightToolbar'
import DictTag from '@/components/DictTag'
import { useDict } from '@/hooks'
import { handleTree } from '@/utils/ruoyi'

export default function DeptPage() {
  const dicts = useDict('sys_normal_disable')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()
  const [showSearch, setShowSearch] = useState(true)

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = (await listDept(searchForm.getFieldsValue())) as any
      setData(handleTree(res.data || [], 'deptId', 'parentId', 'children'))
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchList() }, [])

  const handleAdd = (parentId = 0) => {
    form.resetFields()
    form.setFieldsValue({ parentId, orderNum: 0, status: '0' })
    setTitle('添加部门')
    setOpen(true)
  }

  const handleEdit = async (row: any) => {
    form.resetFields()
    setTitle('修改部门')
    const res = (await getDept(row.deptId)) as any
    form.setFieldsValue(res.data)
    setOpen(true)
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (values.deptId) { await updateDept(values); message.success('修改成功') }
    else { await addDept(values); message.success('新增成功') }
    setOpen(false); fetchList()
  }

  const handleDelete = (deptId: number) => {
    Modal.confirm({ title: '提示', content: '确认删除该部门？', onOk: async () => { await delDept(deptId); message.success('删除成功'); fetchList() } })
  }

  const columns: TableColumnsType = [
    { title: '部门名称', dataIndex: 'deptName', width: 260 },
    { title: '排序', dataIndex: 'orderNum', width: 60 },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => <DictTag options={dicts['sys_normal_disable'] || []} value={v} /> },
    {
      title: '操作', width: 200,
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip>
          <Tooltip title="新增"><Button type="link" size="small" icon={<PlusOutlined />} onClick={() => handleAdd(row.deptId)} /></Tooltip>
          <Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(row.deptId)} /></Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Form form={searchForm} layout="inline" onFinish={fetchList}>
            <Form.Item name="deptName" label="部门名称"><Input placeholder="请输入" allowClear /></Form.Item>
            <Form.Item name="status" label="状态">
              <Select placeholder="状态" allowClear style={{ width: 120 }} options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} />
            </Form.Item>
            <Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); fetchList() }}>重置</Button></Space></Form.Item>
          </Form>
        </Card>
      )}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd()}>新增</Button>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="deptId" loading={loading} columns={columns} dataSource={data} pagination={false}
          expandable={{ childrenColumnName: 'children', defaultExpandAllRows: true }}
        />
      </Card>
      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} width={580} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="deptId" hidden><Input /></Form.Item>
          <Form.Item name="parentId" label="上级部门"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="deptName" label="部门名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="orderNum" label="显示排序" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="leader" label="负责人"><Input /></Form.Item>
          <Form.Item name="phone" label="联系电话"><Input /></Form.Item>
          <Form.Item name="email" label="邮箱"><Input /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
