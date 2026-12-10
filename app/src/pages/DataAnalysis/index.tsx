import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { App, Button } from 'antd'
import { CalendarOutlined } from '@ant-design/icons'
import dayjs from '@/plugins/dayJs'
import DataModulesGrid from './DataModulesGrid'
import { useWorkoutStore } from '@/store/modules/healthStore'
import './index.scss'

// 计算时间范围
const calculateTimeRange = (workouts: Array<{ start_date?: string }>): string => {
  const dates = workouts
    .map(w => w.start_date)
    .filter(Boolean)
    .map(d => dayjs(d))
    .filter(d => d.isValid())

  if (dates.length === 0) return '暂无数据'

  const timestamps = dates.map(d => d.unix())
  const minTimestamp = Math.min(...timestamps)
  const maxTimestamp = Math.max(...timestamps)
  const minDate = dayjs.unix(minTimestamp)
  const maxDate = dayjs.unix(maxTimestamp)

  if (minDate.format('YYYY-MM-DD') === maxDate.format('YYYY-MM-DD')) {
    return minDate.format('YYYY年MM月DD日')
  }
  return `${minDate.format('YYYY年MM月DD日')} - ${maxDate.format('YYYY年MM月DD日')}`
}

const DataAnalysisPage: React.FC = () => {
  const navigate = useNavigate()
  const { workoutData, clearWorkoutData } = useWorkoutStore()
  const { modal } = App.useApp()

  const timeRange = useMemo(() => calculateTimeRange(workoutData.workouts), [workoutData.workouts])

  return (
    <div className="data-analysis-page">
      {/* 顶部标题区域 */}
      <div className="analysis-header">
        <div className="header-content">
          <div className="header-title-row">
            <h1 className="header-title">健康数据分析</h1>
            <div className="header-meta">
              {timeRange !== '暂无数据' && (
                <>
                  <CalendarOutlined />
                  <span>{timeRange}</span>
                </>
              )}
              <Button
                size="small"
                danger
                type="primary"
                style={{ marginLeft: 12 }}
                onClick={() => {
                  modal.confirm({
                    centered: true,
                    title: '确认清除缓存？',
                    content: '清除后将移除本地已解析的训练数据，返回首页后需要重新上传解析文件。',
                    okText: '确认清除并返回首页',
                    cancelText: '取消',
                    okButtonProps: { danger: true },
                    onOk: () => {
                      clearWorkoutData()
                      navigate('/', { replace: true })
                    },
                  })
                }}
              >
                清除缓存并返回首页
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 数据模块入口 */}
      <DataModulesGrid />
    </div>
  )
}

export default DataAnalysisPage
