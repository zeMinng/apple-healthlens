import { Outlet } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'
import ToolHeader from './components/ToolHeader/ToolHeader'
import FooterComponent from './components/Footer/Footer'

const layoutStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: '100%',
  height: '100vh',
  minHeight: '100vh',
  overflow: 'auto',
}

const contentStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
}

const MyLayout: React.FC = () => {
  const { isDark } = useTheme()

  const headerStyle: React.CSSProperties = {
    paddingInline: 16,
    height: 64,
    position: 'sticky',
    top: 0,
    zIndex: 20,
    flexShrink: 0,
    // 磨砂玻璃效果
    backgroundColor: isDark
      ? 'rgba(30, 30, 30, 0.2)' // 暗黑模式半透明
      : 'rgba(255, 255, 255, 0)', // 浅色模式半透明
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    borderBottom: isDark
      ? '1px solid rgba(255, 255, 255, 0.1)'
      : '1px solid rgba(0, 0, 0, 0.08)',
  }
  
  return (
    <div style={layoutStyle} className="layout">
      <header style={headerStyle} className="backdrop-blur">
        <ToolHeader />
      </header>
      <main className="h-full flex flex-col">
        <div style={contentStyle} className="flex-1 p-4">
          <Outlet />
        </div>
        <FooterComponent />
      </main>
    </div>
  )
}

export default MyLayout
