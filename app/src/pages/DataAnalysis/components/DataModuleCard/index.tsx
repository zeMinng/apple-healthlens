import React from 'react'
import { Card } from 'antd'
import { RightOutlined } from '@ant-design/icons'
import './index.scss'

export interface DataModuleCardProps {
  /** 图标 */
  icon: React.ReactNode
  /** 标题 */
  title: string
  /** 卡片内容 */
  children: React.ReactNode
  /** 自定义类名，用于样式定制 */
  className?: string
  /** 是否鼠标移过时可浮起 */
  hoverable?: boolean
  /** 点击事件 */
  onClick?: () => void
}

/**
 * 数据模块卡片组件
 * 统一的卡片样式，用于展示不同类型的数据模块
 */
const DataModuleCard: React.FC<DataModuleCardProps> = ({
  icon,
  title,
  children,
  className = '',
  hoverable = false,
  onClick,
}) => {
  return (
    <Card
      title={
        <div className="card-header" onClick={onClick}>
          <div className="card-icon">{icon}</div>
          <div className="card-title">{title}</div>
        </div>
      }
      extra={<RightOutlined onClick={onClick} className="card-arrow" />}
      className={`data-module-card ${className}`.trim()}
      hoverable={hoverable}
    >
      <div className="card-content">{children}</div>
    </Card>
  )
}

export default DataModuleCard
