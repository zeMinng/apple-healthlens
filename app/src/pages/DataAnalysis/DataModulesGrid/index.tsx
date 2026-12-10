import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ThunderboltOutlined, MoonOutlined, HeartOutlined } from '@ant-design/icons'
import DataModuleCard from '../components/DataModuleCard'
import WorkoutCalendar from './WorkoutCalendar/WorkoutCalendar'
import { useWorkoutStore } from '@/store/modules/healthStore'
import './index.scss'

/**
 * 数据模块网格组件
 * 整合训练数据、睡眠数据、心率数据三个模块
 */
const DataModulesGrid: React.FC = () => {
  const navigate = useNavigate()
  const { workoutData } = useWorkoutStore()
  const workouts = workoutData.workouts || []
  const totalCount = workouts.length

  // 训练数据内容
  const workoutContent = totalCount > 0 ? (
    <div className="workout-content">
      <div className="workout-stats">
        <div className="stat-item">
          <div className="stat-value">{totalCount}</div>
          <div className="stat-label">次训练</div>
        </div>
      </div>
      <div className="workout-calendar-wrapper">
        <WorkoutCalendar workouts={workouts} />
      </div>
    </div>
  ) : (
    <div className="empty-state">暂无训练数据</div>
  )

  return (
    <div className="data-modules-grid">
      {/* 训练数据卡片 */}
      <DataModuleCard
        icon={<ThunderboltOutlined />}
        title="训练与练习"
        className="workout-data-card"
        onClick={() => navigate('/dataAnalysis/workoutDetail')}
      >
        {workoutContent}
      </DataModuleCard>

      {/* 睡眠数据卡片 */}
      <DataModuleCard
        icon={<MoonOutlined />}
        title="睡眠数据"
        className="sleep-data-card"
      >
        <div className="empty-state">正在开发中...</div>
      </DataModuleCard>

      {/* 心率数据卡片 */}
      <DataModuleCard
        icon={<HeartOutlined />}
        title="心率数据"
        className="heart-rate-data-card"
      >
        <div className="empty-state">正在开发中...</div>
      </DataModuleCard>
    </div>
  )
}

export default DataModulesGrid
