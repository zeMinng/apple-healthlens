import init, { health_parser } from './wasm/health_parser'
import { Logger, post } from './logger'

/** ============ 进度数据类型 ============ */
interface ProgressData {
  phase: 'prepare' | 'unzip' | 'parse_xml' | 'complete'
  phaseDisplay: string
  overallProgress: number // 0-100
  stageProgress: number | null // 0-100 或 null
  message: string
}

/** ============ 解析阶段函数 ============ */
// 全局上下文，避免在各阶段函数间反复传递 logger
let ctx: { logger: Logger } | null = null
function requireCtx(): { logger: Logger } {
  if (!ctx) throw new Error('上下文未初始化')
  return ctx
}

/** 处理错误并发送消息 */
function handleError(err: unknown) {
  const { logger } = requireCtx()
  const errorMessage = err instanceof Error ? err.message : String(err)
  logger.summaryLog(`❌ 解析失败: ${errorMessage}`)
  
  post('done', {
    success: false,
    message: errorMessage,
  })
  post('log', { text: `❌ 错误: ${errorMessage}`, level: 'summary' })
}

/** 读取文件为 Uint8Array */
async function readFileAsUint8Array(file: File): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer()
  return new Uint8Array(arrayBuffer)
}

/** 处理进度回调，将 health_parser 的进度转换为 Worker 消息 */
function handleProgress(progressData: ProgressData) {
  const { logger } = requireCtx()
  
  // 将 overallProgress (0-100) 转换为 0-1 格式
  const progressValue = progressData.overallProgress / 100
  
  // 构建进度文本
  let progressText = progressData.phaseDisplay
  if (progressData.stageProgress !== null) {
    progressText += ` (${progressData.stageProgress.toFixed(1)}%)`
  }
  if (progressData.message) {
    progressText += ` - ${progressData.message}`
  }
  
  // 发送进度消息
  post('progress', {
    value: Math.min(progressValue, 1),
    text: progressText,
  })
  
  // 记录关键阶段的日志
  if (progressData.phase === 'complete' || progressData.overallProgress === 100) {
    logger.summaryLog(`✅ ${progressData.message || progressData.phaseDisplay}`)
  } else if (progressData.phase === 'prepare' && progressData.overallProgress === 0) {
    logger.summaryLog(`📦 ${progressData.message || progressData.phaseDisplay}`)
  } else if (progressData.phase === 'unzip' && progressData.stageProgress === 100) {
    logger.summaryLog(`✅ ${progressData.message || '解压完成'}`)
  } else if (progressData.phase === 'parse_xml' && progressData.stageProgress === 100) {
    logger.summaryLog(`✅ ${progressData.message || 'XML 解析完成'}`)
  }
}

/** 接收主线程消息 */
self.onmessage = async (event: MessageEvent) => {
  const file = event.data as File
  const logger = new Logger()

  try {
    // 初始化上下文
    ctx = { logger }
    logger.summaryLog(`准备开始解析文件：${file.name}`)

    // 初始化 WASM
    await init()

    // 读取文件
    logger.summaryLog('📖 转换文件格式中(Uint8Array)...')
    const bytes = await readFileAsUint8Array(file)

    // 调用 health_parser 进行解析，传入进度回调
    logger.summaryLog('🔍 开始使用 引擎 解析健康数据')
    const result = health_parser(bytes, handleProgress)

    // 检查结果
    if (!result || typeof result !== 'object') {
      throw new Error('解析结果格式错误')
    }

    const workoutCount = result.workout_count || 0

    logger.summaryLog(`✅ 解析完成，共 ${workoutCount} 个运动记录`)

    // 发送完成消息
    post('done', {
      success: true,
      data: result,
      message: `全部解析完成 🎉 共 ${workoutCount} 个运动记录`,
    })
  } catch (err) {
    handleError(err)
  } finally {
    // 清理上下文，避免内存泄漏
    ctx = null
  }
}
