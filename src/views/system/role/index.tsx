import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Select, Space, Table, Tooltip, message, InputNumber, Tree } from 'antd'
import type { TableColumnsType } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import { listRole, getRole, addRole, updateRole, delRole } from '@/api/system/role'
import { treeselect as menuTreeselect, roleMenuTreeselect } from '@/api/system/menu'
import RightToolbar from '@/components/RightToolbar'
import DictTag from '@/components/DictTag'
import { useDict } from '@/hooks'
import { parseTime } from '@/utils/ruoyi'

export default function RolePage() {
  const dicts = useDict('sys_normal_disable')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [menuTree, setMenuTree] = useState<any[]>([])
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([])
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = (await listRole(query)) as any
      setData(res.rows || [])
      setTotal(res.total || 0)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchList() }, [query])

  const handleAdd = async () => {
    form.resetFields()
    setTitle('添加角色')
    const res = (await menuTreeselect()) as any
    setMenuTree(res.data || [])
    setCheckedKeys([])
    setOpen(true)
  }

  const handleEdit = async (row: any) => {
    form.resetFields()
    setTitle('修改角色')
    const [roleRes, menuRes] = (await Promise.all([getRole(row.roleId), roleMenuTreeselect(row.roleId)])) as any[]
    form.setFieldsValue(roleRes.data)
    setMenuTree(menuRes.data?.menus || [])
    setCheckedKeys((menuRes.data?.checkedKeys || []) as React.Key[])
    setOpen(true)
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    values.menuIds = checkedKeys
    if (values.roleId) {
      await updateRole(values)
      message.success('修改成功')
    } else {
      await addRole(values)
      message.success('新增成功')
    }
    setOpen(false)
    fetchList()
  }

  const handleDelete = (ids: React.Key[]) => {
    Modal.confirm({
      title: '提示', content: `确认删除角色编号为「${ids.join(',')}」的数据项？`,
      onOk: async () => { await delRole(ids.join(',')); message.success('删除成功'); fetchList() },
    })
  }

  const columns: TableColumnsType = [
    { title: '角色编号', dataIndex: 'roleId', width: 80 },
    { title: '角色名称', dataIndex: 'roleName' },
    { title: '权限字符', dataIndex: 'roleKey' },
    { title: '显示顺序', dataIndex: 'roleSort', width: 80 },
    { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => <DictTag options={dicts['sys_normal_disable'] || []} value={v} /> },
    { title: '创建时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    {
      title: '操作', width: 160, fixed: 'right',
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="修改"><Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(row)} /></Tooltip>
          <Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.roleId])} /></Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}>
            <Form.Item name="roleName" label="角色名称"><Input placeholder="请输入" allowClear /></Form.Item>
            <Form.Item name="roleKey" label="权限字符"><Input placeholder="请输入" allowClear /></Form.Item>
            <Form.Item name="status" label="状态">
              <Select placeholder="角色状态" allowClear style={{ width: 120 }} options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button>
                <Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      )}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
            <Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button>
          </Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="roleId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 800 }}
          rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
          pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`,
            onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }),
          }}
        />
      </Card>

      <Modal title={title} open={open} onOk={handleSubmit} onCancel={() => setOpen(false)} width={580} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="roleId" hidden><Input /></Form.Item>
          <Form.Item name="roleName" label="角色名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="roleKey" label="权限字符" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="roleSort" label="显示顺序" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={(dicts['sys_normal_disable'] || []).map((d) => ({ label: d.label, value: d.value }))} />
          </Form.Item>
          <Form.Item label="菜单权限">
            <Tree checkable treeData={menuTree} checkedKeys={checkedKeys} onCheck={(keys) => setCheckedKeys(keys as React.Key[])}
              fieldNames={{ title: 'label', key: 'id', children: 'children' }} style={{ maxHeight: 300, overflow: 'auto' }}
            />
          </Form.Item>
          <Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
