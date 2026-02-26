import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tree,
  Tooltip,
  message,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  KeyOutlined,
} from '@ant-design/icons'
import {
  listUser,
  getUser,
  addUser,
  updateUser,
  delUser,
  resetUserPwd,
  deptTreeSelect,
} from '@/api/system/user'
import { listRole } from '@/api/system/role'
import { listPost } from '@/api/system/post'
import RightToolbar from '@/components/RightToolbar'
import DictTag from '@/components/DictTag'
import { useDict } from '@/hooks'
import { parseTime } from '@/utils/ruoyi'
import type { ApiResponse, PageResult } from '@/types/api'

export default function UserPage() {
  const dicts = useDict('sys_normal_disable', 'sys_user_sex')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [deptTree, setDeptTree] = useState<any[]>([])
  const [postOptions, setPostOptions] = useState<any[]>([])
  const [roleOptions, setRoleOptions] = useState<any[]>([])
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = (await listUser(query)) as any
      setData(res.data.rows || [])
      setTotal(res.data.total || 0)
    } finally {
      setLoading(false)
    }
  }

  const fetchDeptTree = async () => {
    const res = (await deptTreeSelect()) as any
    setDeptTree(res.data || [])
  }

  useEffect(() => {
    fetchList()
  }, [query])
  useEffect(() => {
    fetchDeptTree()
  }, [])

  const handleSearch = (values: any) => {
    setQuery({ ...query, ...values, pageNum: 1 })
  }

  const handleReset = () => {
    searchForm.resetFields()
    setQuery({ pageNum: 1, pageSize: 10 })
  }

  const handleAdd = async () => {
    form.resetFields()
    setTitle('添加用户')
    try {
      const [postRes, roleRes] = (await Promise.all([listPost(), listRole()])) as any[]
      setPostOptions((postRes.rows || []).map((p: any) => ({ label: p.postName, value: p.postId })))
      setRoleOptions((roleRes.rows || []).map((r: any) => ({ label: r.roleName, value: r.roleId })))
    } catch {
      /* */
    }
    setOpen(true)
  }

  const handleEdit = async (row: any) => {
    form.resetFields()
    setTitle('修改用户')
    const res = (await getUser(row.userId)) as any
    const d = res.data
    form.setFieldsValue({ ...(d as Record<string, any>), postIds: d.postIds, roleIds: d.roleIds })
    try {
      const [postRes, roleRes] = (await Promise.all([listPost(), listRole()])) as any[]
      setPostOptions((postRes.rows || []).map((p: any) => ({ label: p.postName, value: p.postId })))
      setRoleOptions((roleRes.rows || []).map((r: any) => ({ label: r.roleName, value: r.roleId })))
    } catch {
      /* */
    }
    setOpen(true)
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (values.userId) {
      await updateUser(values)
      message.success('修改成功')
    } else {
      await addUser(values)
      message.success('新增成功')
    }
    setOpen(false)
    fetchList()
  }

  const handleDelete = (userIds: React.Key[]) => {
    Modal.confirm({
      title: '提示',
      content: `确认删除用户编号为「${userIds.join(',')}」的数据项？`,
      onOk: async () => {
        await delUser(userIds.join(','))
        message.success('删除成功')
        fetchList()
      },
    })
  }

  const handleResetPwd = (row: any) => {
    Modal.confirm({
      title: '提示',
      content: `确认重置「${row.userName}」的密码？`,
      onOk: async () => {
        await resetUserPwd(row.userId, '123456')
        message.success('重置成功，新密码为 123456')
      },
    })
  }

  const columns: TableColumnsType = [
    { title: '用户编号', dataIndex: 'userId', minWidth: 100, align: 'center' },
    { title: '用户名称', dataIndex: 'userName', align: 'center', ellipsis: true },
    { title: '用户昵称', dataIndex: 'nickName', align: 'center', ellipsis: true },
    { title: '部门', dataIndex: ['dept', 'deptName'], minWidth: 120, align: 'center', ellipsis: true },
    { title: '手机号码', dataIndex: 'phonenumber', minWidth: 130, align: 'center', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      minWidth: 80,
      render: (v: string) => <DictTag options={dicts['sys_normal_disable'] || []} value={v} />,
			align: 'center',
			ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      minWidth: 160,
      render: (v: string) => parseTime(v),
      align: 'center',
      ellipsis: true,
    },
    {
      title: '操作',
      minWidth: 200,
			align: 'center',
      fixed: 'right',
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="修改">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(row)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete([row.userId])}
            />
          </Tooltip>
          <Tooltip title="重置密码">
            <Button
              type="link"
              size="small"
              icon={<KeyOutlined />}
              onClick={() => handleResetPwd(row)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <Row gutter={16}>
      <Col xs={24} md={5}>
        <Card size="small">
          {deptTree.length > 0 && (
            <Tree
              defaultExpandAll
              fieldNames={{ title: 'label', key: 'id', children: 'children' }}
              treeData={deptTree}
              onSelect={(keys) => setQuery({ ...query, deptId: keys[0], pageNum: 1 })}
            />
          )}
        </Card>
      </Col>
      <Col xs={24} md={19}>
        {showSearch && (
          <Card size="small" style={{ marginBottom: 16 }}>
            <Form form={searchForm} layout="inline" onFinish={handleSearch}>
              <Form.Item name="userName" label="用户名称">
                <Input placeholder="请输入" allowClear />
              </Form.Item>
              <Form.Item name="phonenumber" label="手机号码">
                <Input placeholder="请输入" allowClear />
              </Form.Item>
              <Form.Item name="status" label="状态">
                <Select
                  placeholder="用户状态"
                  allowClear
                  style={{ width: 120 }}
                  options={(dicts['sys_normal_disable'] || []).map((d) => ({
                    label: d.label,
                    value: d.value,
                  }))}
                />
              </Form.Item>
              <Form.Item>
                <Space>
                  <Button type="primary" icon={<SearchOutlined />} htmlType="submit">
                    搜索
                  </Button>
                  <Button onClick={handleReset}>重置</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        )}
        <Card size="small">
          <div className="flex items-center justify-between mb-4">
            <Space>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                新增
              </Button>
              <Button
                type="primary"
								danger
                icon={<DeleteOutlined />}
                disabled={!selectedRowKeys.length}
                onClick={() => handleDelete(selectedRowKeys)}
              >
                删除
              </Button>
            </Space>
            <RightToolbar
              showSearch={showSearch}
              onToggleSearch={() => setShowSearch(!showSearch)}
              onRefresh={fetchList}
            />
          </div>
          <Table
            rowKey="userId"
            loading={loading}
            columns={columns}
            dataSource={data}
            scroll={{ x: 900 }}
            rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
            pagination={{
              current: query.pageNum,
              pageSize: query.pageSize,
              total,
              showSizeChanger: true,
              showTotal: (t) => `共 ${t} 条`,
              onChange: (page, size) => setQuery({ ...query, pageNum: page, pageSize: size }),
            }}
          />
        </Card>
      </Col>

      <Modal
        title={title}
        open={open}
        onOk={handleSubmit}
        onCancel={() => setOpen(false)}
        width={640}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="userId" hidden>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="nickName" label="用户昵称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="deptId" label="归属部门">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="phonenumber" label="手机号码">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="email" label="邮箱">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          {!form.getFieldValue('userId') && (
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="userName" label="用户名称" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="password" label="用户密码" rules={[{ required: true }]}>
                  <Input.Password />
                </Form.Item>
              </Col>
            </Row>
          )}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sex" label="用户性别">
                <Select
                  options={(dicts['sys_user_sex'] || []).map((d) => ({
                    label: d.label,
                    value: d.value,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="状态">
                <Select
                  options={(dicts['sys_normal_disable'] || []).map((d) => ({
                    label: d.label,
                    value: d.value,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="postIds" label="岗位">
                <Select mode="multiple" options={postOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="roleIds" label="角色">
                <Select mode="multiple" options={roleOptions} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </Row>
  )
}
