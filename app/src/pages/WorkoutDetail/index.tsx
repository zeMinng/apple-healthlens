import React from 'react'
import { Tag } from 'antd'
import Breadcrumb from '@/components/common/Breadcrumb'
import WorkoutDetailSummary from './WorkoutDetailSummary/workoutDetailSummary'
import WorkoutDetailEfficiency from './WorkoutDetailEfficiency/workoutDetailEfficiency'
import WorkoutDetailTable from './WorkoutDetailTable/workoutDetailTable'
import './index.scss'

/**
 * 训练与练习详情页：头部组件（header）
 */
const WorkoutDetailHeader: React.FC = () => {
  return (
    <div className="workout-detail-header">
      <Breadcrumb />
      <div className="header-main">
        <div className="title-row">
          <h1 className="page-title">训练数据全景看板</h1>
          <Tag color="geekblue" className="page-tag">
            汇总视角
          </Tag>
        </div>
        <p className="page-subtitle">
          汇总你近期的训练与练习记录（心率、配速、距离、消耗、恢复），提供趋势与分布对比，帮助你看清训练负荷是否平衡、效率是否提升，并及时发现过度或不足。
        </p>
        <div className="page-meta">
          <span className="page-meta-item">覆盖数据：心率 / 配速 / 距离 / 消耗 / 恢复</span>
          <span className="page-dot">·</span>
          <span className="page-meta-item">时间范围：最近 30 天（随筛选自动更新）</span>
          <span className="page-dot">·</span>
          <span className="page-meta-item">设备来源：Apple Watch 训练记录</span>
        </div>
        <div className="dashboard-highlights">
          <span className="highlight-chip">趋势对比：心率区间、配速曲线、训练负荷</span>
          <span className="highlight-chip">效率评估：单位时间消耗、速度稳定性、恢复建议</span>
          <span className="highlight-chip">风险提醒：过度训练信号、心率异常波动</span>
        </div>
      </div>
    </div>
  )
}

const WorkoutDetail: React.FC = () => {
  return (
    <div className="workout-detail">
      <WorkoutDetailHeader />
      
      <WorkoutDetailSummary />
      <WorkoutDetailEfficiency />
      <WorkoutDetailTable />
    </div>
  )
}

export default WorkoutDetail
