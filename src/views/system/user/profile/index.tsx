import { Card, Descriptions, Avatar, Row, Col, Tabs } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { useUserStore } from '@/stores/useUserStore'

export default function Profile() {
  const userInfo = useUserStore((s) => s.userInfo)

  return (
    <Row gutter={16}>
      <Col xs={24} md={8}>
        <Card>
          <div className="flex flex-col items-center justify-center py-5">
            <Avatar size={100} icon={<UserOutlined />} src={userInfo?.avatar} />
            <h3 style={{ marginTop: 16, marginBottom: 4 }}>{userInfo?.nickName || '-'}</h3>
            <p style={{ color: '#999', margin: 0 }}>{userInfo?.dept?.deptName || '-'}</p>
          </div>
        </Card>
      </Col>
      <Col xs={24} md={16}>
        <Card>
          <Tabs
            items={[
              {
                key: 'info',
                label: '基本资料',
                children: (
                  <Descriptions column={1} bordered>
                    <Descriptions.Item label="用户昵称">{userInfo?.nickName}</Descriptions.Item>
                    <Descriptions.Item label="用户名称">{userInfo?.userName}</Descriptions.Item>
                    <Descriptions.Item label="手机号码">{userInfo?.phonenumber}</Descriptions.Item>
                    <Descriptions.Item label="邮箱">{userInfo?.email}</Descriptions.Item>
                    <Descriptions.Item label="所属部门">
                      {userInfo?.dept?.deptName}
                    </Descriptions.Item>
                  </Descriptions>
                ),
              },
              {
                key: 'resetPwd',
                label: '修改密码',
                children: <p>修改密码功能待实现</p>,
              },
            ]}
          />
        </Card>
      </Col>
    </Row>
  )
}
