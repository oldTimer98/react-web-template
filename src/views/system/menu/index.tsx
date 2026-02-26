import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tooltip,
  TreeSelect,
  message,
  Radio,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  DownOutlined,
  UpOutlined,
} from '@ant-design/icons'
import { listMenu, getMenu, addMenu, updateMenu, delMenu, treeselect } from '@/api/system/menu'
import RightToolbar from '@/components/RightToolbar'
import { handleTree } from '@/utils/ruoyi'

const menuTypeOptions = [
  { label: '目录', value: 'M' },
  { label: '菜单', value: 'C' },
  { label: '按钮', value: 'F' },
]

export default function MenuPage() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [menuOptions, setMenuOptions] = useState<any[]>([])
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()
  const [showSearch, setShowSearch] = useState(true)

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = (await listMenu(searchForm.getFieldsValue())) as any
      setData(handleTree(res.data || [], 'menuId', 'parentId', 'children'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  const fetchMenuTree = async () => {
    const res = (await treeselect()) as any
    setMenuOptions([{ id: 0, label: '主类目', children: res.data || [] }])
  }

  const handleAdd = (parentId = 0) => {
    form.resetFields()
    form.setFieldsValue({
      parentId,
      menuType: 'M',
      orderNum: 0,
      isFrame: '1',
      isCache: '0',
      visible: '0',
      status: '0',
    })
    setTitle('添加菜单')
    fetchMenuTree()
    setOpen(true)
  }

  const handleEdit = async (row: any) => {
    form.resetFields()
    setTitle('修改菜单')
    const res = (await getMenu(row.menuId)) as any
    form.setFieldsValue(res.data)
    fetchMenuTree()
    setOpen(true)
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (values.menuId) {
      await updateMenu(values)
      message.success('修改成功')
    } else {
      await addMenu(values)
      message.success('新增成功')
    }
    setOpen(false)
    fetchList()
  }

  const handleDelete = (menuId: number) => {
    Modal.confirm({
      title: '提示',
      content: '确认删除该菜单项？',
      onOk: async () => {
        await delMenu(menuId)
        message.success('删除成功')
        fetchList()
      },
    })
  }

  const columns: TableColumnsType = [
    { title: '菜单名称', dataIndex: 'menuName', width: 200 },
    { title: '图标', dataIndex: 'icon', width: 80 },
    { title: '排序', dataIndex: 'orderNum', width: 60 },
    { title: '权限标识', dataIndex: 'perms' },
    { title: '组件路径', dataIndex: 'component' },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (v: string) => (v === '0' ? '正常' : '停用'),
    },
    {
      title: '操作',
      width: 200,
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
          <Tooltip title="新增">
            <Button
              type="link"
              size="small"
              icon={<PlusOutlined />}
              onClick={() => handleAdd(row.menuId)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(row.menuId)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Form form={searchForm} layout="inline" onFinish={fetchList}>
            <Form.Item name="menuName" label="菜单名称">
              <Input placeholder="请输入" allowClear />
            </Form.Item>
            <Form.Item name="status" label="状态">
              <Select
                placeholder="菜单状态"
                allowClear
                style={{ width: 120 }}
                options={[
                  { label: '正常', value: '0' },
                  { label: '停用', value: '1' },
                ]}
              />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button type="primary" icon={<SearchOutlined />} htmlType="submit">
                  搜索
                </Button>
                <Button
                  onClick={() => {
                    searchForm.resetFields()
                    fetchList()
                  }}
                >
                  重置
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      )}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd()}>
            新增
          </Button>
          <RightToolbar
            showSearch={showSearch}
            onToggleSearch={() => setShowSearch(!showSearch)}
            onRefresh={fetchList}
          />
        </div>
        <Table
          rowKey="menuId"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{ x: 900 }}
          pagination={false}
          expandable={{
            childrenColumnName: 'children',
            defaultExpandAllRows: true,
          }}
        />
      </Card>

      <Modal
        title={title}
        open={open}
        onOk={handleSubmit}
        onCancel={() => setOpen(false)}
        width={640}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="menuId" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="parentId" label="上级菜单">
            <TreeSelect
              treeData={menuOptions}
              fieldNames={{ label: 'label', value: 'id', children: 'children' }}
              placeholder="选择上级菜单"
            />
          </Form.Item>
          <Form.Item name="menuType" label="菜单类型">
            <Radio.Group options={menuTypeOptions} />
          </Form.Item>
          <Form.Item name="menuName" label="菜单名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="orderNum" label="显示排序" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="path" label="路由地址">
            <Input />
          </Form.Item>
          <Form.Item name="component" label="组件路径">
            <Input />
          </Form.Item>
          <Form.Item name="perms" label="权限标识">
            <Input />
          </Form.Item>
          <Form.Item name="icon" label="菜单图标">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select
              options={[
                { label: '正常', value: '0' },
                { label: '停用', value: '1' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
