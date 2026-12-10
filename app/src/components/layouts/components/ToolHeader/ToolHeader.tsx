import { useNavigate } from 'react-router-dom'
import { Popover, Flex, Button, Tooltip } from 'antd'
import { QuestionCircleOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useTheme } from '@/hooks/useTheme'
import MenuWrap from '../Menu/Menu'
import LOGO_URL from '@/assets/logo.png'
import './ToolHeader.scss'

const APP_NAME = import.meta.env.VITE_APP_TITLE_NAME

const ToolHeader: React.FC = () => {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="tool-header">
      <div className="logo-section" onClick={() => navigate('/', { replace: true })}>
        <img
          src={LOGO_URL}
          alt="logo"
          className="logo-image"
        />
        <span className="app-name">{APP_NAME}</span>
      </div>

      {/* 右侧功能区 */}
      <Flex gap="small" align="center" className="action-buttons">
        <MenuWrap />

        <div className="time" style={{fontSize: 14, color: 'var(--text-secondary)'}}>最后更新时间：{__BUILD_TIME__}</div>

        {/* 主题切换按钮 */}
        <Tooltip title={isDark ? '切换到亮色模式' : '切换到暗色模式'}>
          <Button
            type="text"
            icon={isDark ? <SunOutlined /> : <MoonOutlined />}
            onClick={toggleTheme}
            className={`theme-toggle-btn ${isDark ? 'dark-mode' : ''}`}
          />
        </Tooltip>

        {/* 帮助按钮 */}
        <Tooltip title="帮助信息">
          <Popover
            trigger="click"
            placement="bottomRight"
            content={
              <div className="help-popover">
                <p className="help-title">{APP_NAME}</p>
                <p className="help-description">
                  苹果健康训练数据分析助手，数据仅在本地处理，不会上传至服务器
                </p>
              </div>
            }
          >
            <Button
              type="text"
              icon={<QuestionCircleOutlined />}
              className="help-btn"
            />
          </Popover>
        </Tooltip>
      </Flex>
    </div>
  )
}

export default ToolHeader
