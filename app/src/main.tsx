import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/plugins/vconsole'

// 样式导入顺序：
// 1. 引入主题样式（定义 CSS 变量，需要在 Tailwind 之前）
import './styles/themes/theme.scss'
// 2. 引入全局样式和 Tailwind（使用 CSS 变量）
import './index.css'
// 3. 引入应用组件
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
