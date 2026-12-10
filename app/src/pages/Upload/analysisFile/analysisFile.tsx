import React, { useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flex, Button, message, Typography, Timeline } from 'antd'
import type { RcFile } from 'antd/es/upload/interface'
import { useHealthParserWorker } from '@/hooks/webWorker/useHealthParserWorker'
import { useWorkoutStore } from '@/store/modules/healthStore'

import './analysisFile.scss'

const { Text } = Typography

const AnalysisFilePage: React.FC<{
  file: RcFile | null
  onBack: () => void
}> = ({ file, onBack }) => {
  const navigate = useNavigate()
  const [messageApi, contextHolder] = message.useMessage()
  const { progress, logs, parseZip, stopParse } = useHealthParserWorker()
  const { setWorkoutData, clearWorkoutData } = useWorkoutStore()
  const currentFileRef = useRef<RcFile | null>(null)

  /** 监听文件变化，开始解析 */
  useEffect(() => {
    if (!file) return
    currentFileRef.current = file

    const parseFile = async () => {
      try {
        const data = await parseZip(file)
        if (!currentFileRef.current) {
          return
        }
        setWorkoutData(data)
        messageApi.success(`解析成功，共 ${data.workout_count} 条记录`)
      } catch (err: unknown) {
        if (err instanceof Error && err.message === '用户取消了解析') {
          return
        }
        messageApi.error(`解析失败：${err instanceof Error ? err.message : '未知错误'}`)
        if (currentFileRef.current === file) {
          currentFileRef.current = null
        }
      }
    }

    parseFile()

    return () => {
      // 清理函数
    }
  }, [file, parseZip, setWorkoutData, messageApi])

  /** 处理返回按钮点击 */
  const handleBack = () => {
    stopParse()
    clearWorkoutData()
    currentFileRef.current = null
    onBack()
  }

  /** 查看数据总览 */
  const handleViewDetail = () => {
    if (progress.value === 1) {
      navigate('/dataAnalysis')
    } else {
      messageApi.warning('数据正在解析中，请稍候...')
    }
  }

  return (
    <div className="analysisFile">
      {contextHolder}
      <div className="analysisFile-header">
        <div className="file-info">
          <Text className="file-name" ellipsis title={file?.name}>
            {file?.name || '未知文件'}
          </Text>
          {file?.size && (
            <Text className="file-size" type="secondary">
              {`${(file.size / 1024 / 1024).toFixed(2)} MB`}
            </Text>
          )}
        </div>
        <div className="progress-wrapper">
          <div className="analysis-progress">
            <div className="analysis-progress__track">
              <div
                className="analysis-progress__fill"
                style={{ width: `${Math.round(progress.value * 100)}%` }}
              />
            </div>
            <span className="analysis-progress__label">
              {Math.round(progress.value * 100)}%
            </span>
          </div>
        </div>
      </div>

      <HistoryProgress logs={logs} currentProgress={progress.text} progressValue={progress.value} />

      <Flex justify="space-between" className="analysisFile-actions">
        <Button onClick={handleBack}>
          取消
        </Button>
        <Button
          type="primary"
          onClick={handleViewDetail}
          disabled={progress.value !== 1}
        >
          查看数据总览
        </Button>
      </Flex>
    </div>
  )
}

interface HistoryProgressProps {
  logs: string[]
  currentProgress: string
  progressValue: number
}

const HistoryProgress: React.FC<HistoryProgressProps> = ({ logs, currentProgress, progressValue }) => {
  const timelineContainerRef = useRef<HTMLDivElement>(null)

  // 合并所有步骤：logs + 当前进度文本（如果不同）
  const allSteps = useMemo(() => {
    const steps = [...logs]
    // 如果当前进度文本不在最后一条日志中，则添加
    if (currentProgress && (steps.length === 0 || steps[steps.length - 1] !== currentProgress)) {
      steps.push(currentProgress)
    }
    return steps
  }, [logs, currentProgress])

  // 自动滚动到底部
  useEffect(() => {
    if (timelineContainerRef.current) {
      timelineContainerRef.current.scrollTop = timelineContainerRef.current.scrollHeight
    }
  }, [allSteps])

  if (allSteps.length === 0) {
    return null
  }

  return (
    <div className="progress-history">
      <div className="progress-history-header">
        <span className="progress-history-title">解析步骤</span>
        <span className="progress-history-count">{allSteps.length} 步</span>
      </div>
      <div className="progress-history-timeline" ref={timelineContainerRef}>
        <Timeline
          items={allSteps.map((item, index) => {
            const isLast = index === allSteps.length - 1
            const isCurrent = isLast && currentProgress === item && progressValue < 1
            const isCompleted = progressValue === 1
            
            return {
              color: isCurrent ? 'blue' : isCompleted ? 'green' : 'gray',
              content: (
                <div className="timeline-item-content">
                  <span className="timeline-item-text">{item}</span>
                  {isCurrent && <span className="timeline-item-badge">进行中</span>}
                </div>
              ),
            }
          })}
        />
      </div>
    </div>
  )
}

export default AnalysisFilePage
