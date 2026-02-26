import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import AdminLayout from '@/layout'

const Login = lazy(() => import('@/views/login'))
const Dashboard = lazy(() => import('@/views/dashboard'))
const NotFound = lazy(() => import('@/views/error/404'))
const Forbidden = lazy(() => import('@/views/error/401'))

// system
const Profile = lazy(() => import('@/views/system/user/profile'))
const User = lazy(() => import('@/views/system/user'))
const Role = lazy(() => import('@/views/system/role'))
const Menu = lazy(() => import('@/views/system/menu'))
const Dept = lazy(() => import('@/views/system/dept'))
const Post = lazy(() => import('@/views/system/post'))
const Dict = lazy(() => import('@/views/system/dict'))
const DictData = lazy(() => import('@/views/system/dict/data'))
const Config = lazy(() => import('@/views/system/config'))
const Notice = lazy(() => import('@/views/system/notice'))

// monitor
const Online = lazy(() => import('@/views/monitor/online'))
const Job = lazy(() => import('@/views/monitor/job'))
const JobLog = lazy(() => import('@/views/monitor/job/log'))
const Operlog = lazy(() => import('@/views/monitor/operlog'))
const Logininfor = lazy(() => import('@/views/monitor/logininfor'))
const Server = lazy(() => import('@/views/monitor/server'))
const Cache = lazy(() => import('@/views/monitor/cache'))
const Druid = lazy(() => import('@/views/monitor/druid'))

// tool
const Gen = lazy(() => import('@/views/tool/gen'))
const Build = lazy(() => import('@/views/tool/build'))
const Swagger = lazy(() => import('@/views/tool/swagger'))

export const constantRoutes = [
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="/index" replace /> },
      { path: 'index', element: <Dashboard /> },

      // 个人中心
      { path: 'user/profile', element: <Profile /> },

      // 系统管理
      { path: 'system/user', element: <User /> },
      { path: 'system/role', element: <Role /> },
      { path: 'system/menu', element: <Menu /> },
      { path: 'system/dept', element: <Dept /> },
      { path: 'system/post', element: <Post /> },
      { path: 'system/dict', element: <Dict /> },
      { path: 'system/dict-data/index/:dictType', element: <DictData /> },
      { path: 'system/config', element: <Config /> },
      { path: 'system/notice', element: <Notice /> },

      // 系统监控
      { path: 'monitor/online', element: <Online /> },
      { path: 'monitor/job', element: <Job /> },
      { path: 'monitor/job-log', element: <JobLog /> },
      { path: 'monitor/job-log/:jobId', element: <JobLog /> },
      { path: 'monitor/operlog', element: <Operlog /> },
      { path: 'monitor/logininfor', element: <Logininfor /> },
      { path: 'monitor/server', element: <Server /> },
      { path: 'monitor/cache', element: <Cache /> },
      { path: 'monitor/druid', element: <Druid /> },

      // 系统工具
      { path: 'tool/gen', element: <Gen /> },
      { path: 'tool/build', element: <Build /> },
      { path: 'tool/swagger', element: <Swagger /> },
    ],
  },
  {
    path: '/401',
    element: <Forbidden />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]

const router = createBrowserRouter(constantRoutes)

export default router
