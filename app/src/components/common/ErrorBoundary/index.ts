import { useRouteError } from 'react-router-dom'
import { ErrorBoundary } from './src/index'

export const ErrorThrower = () => {
  const error = useRouteError()
  throw error // 这里的 throw 会直接触发 App.tsx 里的 ErrorBoundary
}

export default ErrorBoundary
