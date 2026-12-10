import React, { useState, useCallback, useEffect } from 'react'
import type { RcFile } from 'antd/es/upload/interface'
import { CloudUploadOutlined, SearchOutlined, RadarChartOutlined } from '@ant-design/icons'
import UploadFile from './uploadFile/uploadFile'
import AnalysisFile from './analysisFile/analysisFile'
import { useWorkoutStore } from '@/store/modules/healthStore'
import './index.scss'

const UploadPage: React.FC = () => {
  const [current, setCurrent] = useState(0)
  const [fileInfo, setFileInfo] = useState<RcFile | null>(null)

  const initCacheFlag = useWorkoutStore(
    (state) => state.initCacheFlag
  )
  useEffect(() => {
    initCacheFlag()
  }, [initCacheFlag])

  const handleNext = useCallback(() => {
    setCurrent(1)
  }, [])
  const handleBack = useCallback(() => {
    setCurrent(0)
  }, [])

  return (
    <div className="uploadPage w-full max-w-6xl">
      <div className="upload-hero">
        <div className="upload-hero__radial upload-hero__radial--emerald" />
        <div className="upload-hero__radial upload-hero__radial--blue" />
        <div className="upload-hero__radial upload-hero__radial--peach" />

        <HeroIntro />
        <div className="upload-console">
          <UploadSteps current={current} />

          <div className="upload-action">
            {current === 0 && (
              <UploadFile onFileChange={setFileInfo} onNext={handleNext} />
            )}
            {current === 1 && (
              <AnalysisFile file={fileInfo} onBack={handleBack} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/** 顶部信息区 */
const HeroIntro: React.FC = () => {
  const appName = import.meta.env.VITE_APP_TITLE

  return (
    <div className="heroIntro">
      <p className="hero__tagline">{ appName }</p>
      <h1 className="hero__title">
        上传 Apple Health，释放训练潜力
      </h1>
      <p className="hero__description">
        通过 iPhone健康app 导出的 ZIP 文件，即时解析运动记录、心率波动、热量消耗等关键指标，输出可视化洞察。
      </p>
    </div>
  )
}

/** 步骤区 */
const phaseHighlights = [
  {
    title: '上传文件',
    icon: <CloudUploadOutlined />,
    subtitle: '导入 Apple Health ZIP',
  },
  {
    title: '解析数据',
    icon: <SearchOutlined />,
    subtitle: '自动抽取训练记录',
  },
  {
    title: '数据总览',
    icon: <RadarChartOutlined />,
    subtitle: '趋势洞察一目了然',
  },
]
const UploadSteps: React.FC<{
  current: number
}> = ({ current = 0 }) => {
  return (
    <div className="upload-steps">
      <div className="upload-steps__grid">
        {phaseHighlights.map((item, index) => {
          const isActive = index === current
          const isFinished = index < current

          const cardClass = [
            'upload-step',
            isActive ? 'upload-step--active' : '',
            isFinished ? 'upload-step--finished' : '',
          ].filter(Boolean).join(' ')
          
          const badgeClass = [
            'upload-step__badge',
            isActive ? 'upload-step__badge--active' : '',
            isFinished ? 'upload-step__badge--finished' : '',
          ].filter(Boolean).join(' ')

          return (
            <div key={item.title} className={cardClass}>
              {/* 步骤编号 */}
              <div className={badgeClass}>{index + 1}</div>

              <div className="upload-step__body">
                <div className="upload-step__icon" style={{
                  backgroundColor: isActive || isFinished ? '#34d399' : '#e2e8f0',
                  color: isActive || isFinished ? '#fff' : '#94a3b8',
                }}>
                  <span>{item.icon}</span>
                </div>

                <div className="upload-step__text">
                  <div className="upload-step__title-row">
                    <p className="upload-step__title">{item.title}</p>
                    {isFinished && (
                      <svg className="upload-step__check" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <p className="upload-step__subtitle">{item.subtitle}</p>
                </div>
              </div>

              {/* 激活状态高光 */}
              {isActive && <div className="upload-step__glow" />}
            </div>
          )
        })}
      </div>

      {/* 进度指示 */}
      {/* <div className="upload-progress">
        <div className="upload-progress__track">
          <div
            className="upload-progress__fill"
            style={{ width: `${((current + 1) / phaseHighlights.length) * 100}%` }}
          />
        </div>
        <span className="upload-progress__label">步骤 {current + 1} / {phaseHighlights.length}</span>
      </div> */}
    </div>
  )
}

export default UploadPage
