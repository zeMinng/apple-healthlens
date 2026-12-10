import React, { useState, useMemo } from 'react'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from '@/plugins/dayJs'
import type { Workout } from '@/type/workout'
import './WorkoutCalendar.scss'

interface WorkoutCalendarProps {
  workouts: Workout[]
}

/**
 * 训练日历组件
 * 显示指定月份的训练情况，每天一个小方块，根据训练次数显示不同颜色深浅
 * 支持左右箭头切换月份
 */
const WorkoutCalendar: React.FC<WorkoutCalendarProps> = ({ workouts }) => {
  // 当前显示的月份（默认为本月）
  const [currentMonth, setCurrentMonth] = useState(dayjs())
  
  // 计算当前月份每天的训练次数
  const dailyWorkouts = useMemo(() => {
    const currentYearMonth = currentMonth.format('YYYY-MM')
    const daysInMonth = currentMonth.daysInMonth()
    
    // 初始化当前月份所有天数的计数
    const dailyCount: Record<number, number> = {}
    for (let i = 1; i <= daysInMonth; i++) {
      dailyCount[i] = 0
    }
    
    // 统计每天的训练次数
    workouts.forEach(workout => {
      if (!workout.start_date) return
      
      const dateStr = workout.start_date.trim()
      const datePart = dateStr.split(' ')[0] // 获取 "2025-05-07" 部分
      if (!datePart || datePart.length !== 10) return
      
      // 使用 dayjs 解析标准日期格式（iOS 兼容性更好）
      const workoutDate = dayjs(datePart)
      const workoutYearMonth = workoutDate.format('YYYY-MM')
      const dayNum = workoutDate.date()
      
      // 只统计当前月份的训练
      if (workoutYearMonth === currentYearMonth && dayNum > 0 && dayNum <= daysInMonth) {
        dailyCount[dayNum] = (dailyCount[dayNum] || 0) + 1
      }
    })
    
    return dailyCount
  }, [workouts, currentMonth])
  
  // 获取当前月份第一天是星期几（0=周日，1=周一...）
  const firstDayOfWeek = useMemo(() => {
    return currentMonth.date(1).day()
  }, [currentMonth])
  
  // 获取当前月份天数
  const daysInMonth = useMemo(() => {
    return currentMonth.daysInMonth()
  }, [currentMonth])
  
  // 切换月份
  const handlePrevMonth = () => {
    setCurrentMonth(prev => prev.subtract(1, 'month'))
  }
  
  const handleNextMonth = () => {
    setCurrentMonth(prev => prev.add(1, 'month'))
  }
  
  // 根据训练次数获取颜色深浅
  const getColorIntensity = (count: number): string => {
    if (count === 0) return 'transparent'
    
    // 根据次数计算透明度，最多4个等级
    const intensity = Math.min(count, 4)
    const opacity = 0.3 + (intensity - 1) * 0.2 // 0.3, 0.5, 0.7, 0.9
    
    return `rgba(255, 149, 0, ${opacity})` // 使用训练数据的主题色 #FF9500
  }
  
  // 生成日历天数数组（包括前面的空白）
  const calendarDays = useMemo(() => {
    const days: Array<{ day: number; count: number }> = []
    
    // 添加前面的空白
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ day: 0, count: 0 })
    }
    
    // 添加当前月份的天数
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ day, count: dailyWorkouts[day] || 0 })
    }
    
    return days
  }, [firstDayOfWeek, daysInMonth, dailyWorkouts])
  
  return (
    <div className="workout-calendar">
      {/* 月份切换头部 */}
      <div className="calendar-header">
        <button 
          className="month-nav-btn" 
          onClick={handlePrevMonth}
          aria-label="上一月"
        >
          <LeftOutlined />
        </button>
        <div className="month-title">
          {currentMonth.format('YYYY年MM月')}
        </div>
        <button 
          className="month-nav-btn" 
          onClick={handleNextMonth}
          aria-label="下一月"
        >
          <RightOutlined />
        </button>
      </div>
      
      <div className="calendar-grid">
        {/* 星期标题 */}
        <div className="calendar-weekdays">
          {['日', '一', '二', '三', '四', '五', '六'].map((day, index) => (
            <div key={index} className="weekday-label">
              {day}
            </div>
          ))}
        </div>
        
        {/* 日期网格 */}
        <div className="calendar-days">
          {calendarDays.map((item, index) => (
            <div
              key={index}
              className={`calendar-day ${item.day === 0 ? 'empty' : ''} ${item.count > 0 ? 'has-workout' : ''} ${item.day === dayjs().date() && currentMonth.isSame(dayjs(), 'month') ? 'today' : ''}`}
              style={{
                backgroundColor: getColorIntensity(item.count),
              }}
              title={item.day > 0 ? `${currentMonth.month() + 1}月${item.day}日: ${item.count}次训练` : ''}
            >
              {item.day > 0 && <span className="day-number">{item.day}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WorkoutCalendar
