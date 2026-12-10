import { Outlet, type RouteObject } from 'react-router-dom'
import { lazy } from 'react'
import { ErrorThrower } from '@/components/common/ErrorBoundary'
import Layout from '@/components/layouts'
import CacheRedirectGuard from '../guards/CacheRedirectGuard'
const NotFound = lazy(() => import('@/pages/NotFound/notFound'))
const Upload = lazy(() => import('@/pages/Upload'))
const DataAnalysis = lazy(() => import('@/pages/DataAnalysis'))
const DataAnalysiscopy = lazy(() => import('@/pages/DataAnalysis/copy'))
const WorkoutDetail = lazy(() => import('@/pages/WorkoutDetail'))
const WorkoutDetailcopy = lazy(() => import('@/pages/WorkoutDetail-v1'))

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorThrower />,
    children: [
      {
        index: true,
        element: (
          <CacheRedirectGuard>
            <Upload />
          </CacheRedirectGuard>
        ),
        handle: { title: '数据上传' },
      },
      {
        path: 'dataAnalysis',
        element: <Outlet />,
        handle: { title: '数据分析' },
        children: [
          { index: true, element: <DataAnalysis />, },
          { path: 'workoutDetail', element: <WorkoutDetail />, handle: { title: '训练与练习详情' }, },
        ],
      },
      {
        path: '/dataAnalysiscopy',
        element: <DataAnalysiscopy />,
      },
      {
        path: '/workoutDetailcopy',
        element: <WorkoutDetailcopy />,
      }
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
]

export default routes
