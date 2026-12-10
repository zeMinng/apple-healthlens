import React, { useRef, useEffect } from 'react'
import ReactECharts from 'echarts-for-react'
// import EChartsReactCore from 'echarts-for-react/lib/core'
// 引入 ECharts 自身的核心模块（提供绘图引擎）
import * as echarts from 'echarts/core'
import type { EChartsOption, EChartsType } from 'echarts'
type EChartsInstance = EChartsType;
// 引入真正需要的图表类型
import {
  BarChart,
  LineChart,
} from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
} from 'echarts/components'
// 引入渲染器（Canvas 或 SVG）SVGRenderer
import { CanvasRenderer } from 'echarts/renderers'
// 向 ECharts 引擎注册上述插件
echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  BarChart,     // 注册柱状图
  LineChart,    // 注册折线图
  CanvasRenderer
])

interface EProps {
  option: EChartsOption
  style?: React.CSSProperties
  className?: string
  loading?: boolean
  theme?: string | object
  notMerge?: boolean
  lazyUpdate?: boolean
  onEvents?: Record<string, (params: any) => void>;
  onChartReady?: (instance: EChartsInstance) => void
}

const Echart: React.FC<EProps> = ({
  option,
  style,
  className,
  loading = false,
  theme,
  notMerge = true,
  lazyUpdate = true,
  onEvents,
  onChartReady,
}) => {
  const echartsRef = useRef<ReactECharts>(null)

  // const getInstance = () => echartsRef.current?.getEchartsInstance()
  useEffect(() => {
    const echartInstance = echartsRef.current?.getEchartsInstance()
    if (loading) {
      echartInstance?.showLoading()
    } else {
      echartInstance?.hideLoading()
    }
  }, [loading])

  return (
    <ReactECharts
      // echarts={echarts}
      ref={echartsRef}
      className={className}
      style={style}
      option={option}
      theme={theme}
      notMerge={notMerge}
      lazyUpdate={lazyUpdate}
      onEvents={onEvents}
      onChartReady={onChartReady}
      // opts={}
    >
    </ReactECharts>
  )
}

export default Echart
