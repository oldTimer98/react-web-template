import { useEffect, useState } from 'react'
import { Button, Card, Form, Input, Modal, Space, Table, Tooltip, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { DeleteOutlined, SearchOutlined, DownloadOutlined, EyeOutlined, SyncOutlined } from '@ant-design/icons'
import { listTable, delTable, previewTable, synchDb, genCode } from '@/api/tool/gen'
import RightToolbar from '@/components/RightToolbar'
import { parseTime } from '@/utils/ruoyi'

export default function GenPage() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState<Record<string, any>>({ pageNum: 1, pageSize: 10 })
  const [showSearch, setShowSearch] = useState(true)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewData, setPreviewData] = useState<Record<string, any>>({})
  const [searchForm] = Form.useForm()

  const fetchList = async () => { setLoading(true); try { const res = (await listTable(query)) as any; setData(res.rows || []); setTotal(res.total || 0) } finally { setLoading(false) } }
  useEffect(() => { fetchList() }, [query])

  const handleDelete = (ids: React.Key[]) => { Modal.confirm({ title: '提示', content: `确认删除表编号为「${ids.join(',')}」的数据项？`, onOk: async () => { await delTable(ids.join(',')); message.success('删除成功'); fetchList() } }) }
  const handlePreview = async (row: any) => { const res = (await previewTable(row.tableId)) as any; setPreviewData(res.data || {}); setPreviewOpen(true) }
  const handleSynch = (row: any) => { Modal.confirm({ title: '提示', content: `确认同步「${row.tableName}」吗？`, onOk: async () => { await synchDb(row.tableName); message.success('同步成功') } }) }
  const handleGenCode = (row: any) => { genCode(row.tableName).then(() => message.success('生成成功')) }

  const columns: TableColumnsType = [
    { title: '序号', dataIndex: 'tableId', width: 60 },
    { title: '表名称', dataIndex: 'tableName' },
    { title: '表描述', dataIndex: 'tableComment' },
    { title: '实体', dataIndex: 'className', width: 160 },
    { title: '创建时间', dataIndex: 'createTime', width: 160, render: (v: string) => parseTime(v) },
    { title: '更新时间', dataIndex: 'updateTime', width: 160, render: (v: string) => parseTime(v) },
    {
      title: '操作', width: 200, fixed: 'right',
      render: (_: any, row: any) => (
        <Space>
          <Tooltip title="预览"><Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handlePreview(row)} /></Tooltip>
          <Tooltip title="生成代码"><Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => handleGenCode(row)} /></Tooltip>
          <Tooltip title="同步"><Button type="link" size="small" icon={<SyncOutlined />} onClick={() => handleSynch(row)} /></Tooltip>
          <Tooltip title="删除"><Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete([row.tableId])} /></Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {showSearch && (<Card size="small" style={{ marginBottom: 16 }}><Form form={searchForm} layout="inline" onFinish={(v) => setQuery({ ...query, ...v, pageNum: 1 })}><Form.Item name="tableName" label="表名称"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item name="tableComment" label="表描述"><Input placeholder="请输入" allowClear /></Form.Item><Form.Item><Space><Button type="primary" icon={<SearchOutlined />} htmlType="submit">搜索</Button><Button onClick={() => { searchForm.resetFields(); setQuery({ pageNum: 1, pageSize: 10 }) }}>重置</Button></Space></Form.Item></Form></Card>)}
      <Card size="small">
        <div className="flex items-center justify-between mb-4">
          <Space><Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length} onClick={() => handleDelete(selectedRowKeys)}>删除</Button></Space>
          <RightToolbar showSearch={showSearch} onToggleSearch={() => setShowSearch(!showSearch)} onRefresh={fetchList} />
        </div>
        <Table rowKey="tableId" loading={loading} columns={columns} dataSource={data} scroll={{ x: 1000 }} rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} pagination={{ current: query.pageNum, pageSize: query.pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => setQuery({ ...query, pageNum: p, pageSize: s }) }} />
      </Card>
      <Modal title="代码预览" open={previewOpen} onCancel={() => setPreviewOpen(false)} footer={null} width={900}>
        <div className="flex flex-col gap-4 max-h-[60vh] overflow-auto">
          {Object.entries(previewData).map(([key, value]) => (
            <Card key={key} title={key} size="small"><pre className="text-xs whitespace-pre-wrap break-all max-h-60 overflow-auto bg-gray-50 p-3 rounded">{value}</pre></Card>
          ))}
        </div>
      </Modal>
    </div>
  )
}
