import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Form, Input, Button, Checkbox, message } from 'antd'
import { UserOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons'
import { useUserStore } from '@/stores/useUserStore'
import { getCaptchaImage } from '@/api/login'
import { getToken } from '@/utils/auth'
import loginIllustration from '@/assets/images/login.svg'
import './login.scss'

interface LoginFormValues {
  username: string
  password: string
  code: string
  remember: boolean
}

export default function LoginPage() {
  const [form] = Form.useForm<LoginFormValues>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const login = useUserStore((s) => s.login)

  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState({ img: '', uuid: '' })
  const [captchaEnabled, setCaptchaEnabled] = useState(true)

  const fetchCaptcha = useCallback(async () => {
    try {
      const res = await getCaptchaImage()
      const data = res.data ?? res
      setCaptchaEnabled(data.captchaEnabled !== false)
      setCaptcha({ img: data.img, uuid: data.uuid })
    } catch {
      // captcha might be disabled
    }
  }, [])

  useEffect(() => {
    if (getToken()) {
      navigate('/', { replace: true })
      return
    }
    fetchCaptcha()
  }, [])

  const handleSubmit = async (values: LoginFormValues) => {
    setLoading(true)
    try {
      await login({
        username: values.username,
        password: values.password,
        code: values.code || '',
        uuid: captcha.uuid,
      })
      message.success('登录成功')
      const redirect = searchParams.get('redirect') || '/'
      navigate(redirect, { replace: true })
    } catch {
      fetchCaptcha()
    } finally {
      setLoading(false)
    }
  }

  const title = import.meta.env.VITE_APP_TITLE || 'RuoYi 管理系统'

  return (
    <div className="login-container">
      {/* 左侧展示区 */}
      <div className="login-showcase">
        {/* 背景光晕 */}
        <div className="showcase-glow showcase-glow--top" />
        <div className="showcase-glow showcase-glow--bottom" />

        {/* Logo */}
        <div className="showcase-brand">
          <img src="/vite.svg" alt="logo" className="showcase-brand__logo" />
          <span className="showcase-brand__title">{title}</span>
        </div>

        {/* 插画 */}
        <div className="showcase-illustration">
          <img src={loginIllustration} alt="illustration" className="showcase-illustration__img" />
        </div>

        {/* 标语 */}
        <div className="showcase-slogan">
          <h1>开箱即用的中后台管理系统</h1>
          <p>工程化、高性能、跨组件的前端模版</p>
        </div>
      </div>

      {/* 右侧表单区 */}
      <div className="login-form-section">
        <div className="login-card">
          <div className="login-card__header">
            <h2>
              欢迎回来 <span>👋</span>
            </h2>
            <p>请输入您的账户信息以开始管理您的项目</p>
          </div>

          <Form
            form={form}
            onFinish={handleSubmit}
            size="large"
            initialValues={{ remember: true, username: 'admin', password: 'admin123' }}
          >
            <Form.Item name="username" rules={[{ required: true, message: '请输入您的账号' }]}>
              <Input prefix={<UserOutlined />} placeholder="用户名" />
            </Form.Item>

            <Form.Item name="password" rules={[{ required: true, message: '请输入您的密码' }]}>
              <Input.Password prefix={<LockOutlined />} placeholder="密码" />
            </Form.Item>

            {captchaEnabled && (
              <Form.Item name="code" rules={[{ required: true, message: '请输入验证码' }]}>
                <div className="captcha-row">
                  <Input
                    prefix={<SafetyOutlined />}
                    placeholder="验证码"
                    style={{ flex: 1 }}
                    onChange={(e) => form.setFieldValue('code', e.target.value)}
                  />
                  <div className="captcha-wrap" onClick={fetchCaptcha}>
                    {captcha.img ? (
                      <img
                        src={`data:image/svg+xml;base64,${captcha.img}`}
                        alt="验证码"
                        className="captcha-img"
                      />
                    ) : (
                      <span className="captcha-placeholder">点击获取</span>
                    )}
                  </div>
                </div>
              </Form.Item>
            )}

            <Form.Item>
              <div className="flex items-center justify-between">
                <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox>记住账号</Checkbox>
                </Form.Item>
                <a className="login-forgot" href="#">
                  忘记密码?
                </a>
              </div>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                className="login-btn"
              >
                {loading ? '登录中...' : '登录'}
              </Button>
            </Form.Item>
          </Form>

          <div className="login-footer">
            Copyright &copy; 2025 RuoYi. All Rights Reserved.
          </div>
        </div>
      </div>
    </div>
  )
}
