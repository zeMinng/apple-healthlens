import { createBrowserRouter } from 'react-router-dom'
import routes from './modules/routes'

// 使用 data router，配合 RouterProvider / useMatches 等能力
export const router = createBrowserRouter(routes)
