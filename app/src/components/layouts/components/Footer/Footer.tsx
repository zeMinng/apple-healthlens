import { Flex, Typography } from 'antd'
import { GithubOutlined, HeartOutlined } from '@ant-design/icons'
import './Footer.scss'

const { Text, Link } = Typography

const GITHUB_URL = 'https://github.com/zeMinng/apple-healthlens'
const APP_NAME = import.meta.env.VITE_APP_TITLE_NAME

const FooterComponent: React.FC = () => {
  const currentYear = new Date().getFullYear()

  return (
    <div className="footer-container">
      <Flex vertical align="center" gap="small">
        {/* 版权信息 */}
        <Flex align="center" gap="small" wrap="wrap" justify="center">
          <Text type="secondary" className="footer-text">
            © {currentYear > 2025 ? '2025-' + currentYear : currentYear} {APP_NAME}
          </Text>
          <Text type="secondary" className="footer-separator">·</Text>
          <Text type="secondary" className="footer-text">
            数据本地处理，安全私密
          </Text>
        </Flex>

        {/* 链接信息 */}
        <Flex align="center" gap="middle" className="footer-links">
          <Link
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <GithubOutlined />
            <span>GitHub</span>
          </Link>
          <Text type="secondary" className="footer-made-with">
            Made with <HeartOutlined className="footer-heart" /> by zeMinng
          </Text>
        </Flex>
      </Flex>
    </div>
  )
}

export default FooterComponent
