import { Navigate } from 'react-router-dom'
import { useWorkoutStore } from '@/store/modules/healthStore'

/**
 * 缓存重定向守卫
 * 当访问首页时，如果有缓存则重定向到 dataAnalysis 页面
 */
const CacheRedirectGuard: React.FC<{
  children: React.ReactElement
}> = ({ children }) => {
  // const { hasWorkoutCache } = useWorkoutStore()
  const hasWorkoutCache = useWorkoutStore(
    (state) => state.hasWorkoutCache
  )
  
  // 如果有缓存，则重定向到数据分析页面
  if (hasWorkoutCache) {
    return <Navigate to="/dataAnalysis" replace />
  }

  // 否则渲染子组件
  return children
}

export default CacheRedirectGuard
