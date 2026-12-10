import { useCallback, useEffect, useRef, useState } from 'react'
import type { WorkoutResponse } from '@/type'

export interface ParseProgress { value: number; text: string }

export function useHealthParserWorker() {
  const [progress, setProgress] = useState<ParseProgress>({ value: 0, text: '等待开始...' })
  const [logs, setLogs] = useState<string[]>([])
  const workerRef = useRef<Worker | null>(null)
  const resolveRef = useRef<((value: WorkoutResponse) => void) | null>(null)
  const rejectRef = useRef<((error: Error) => void) | null>(null)
  // 保存当前的事件监听器引用，以便清理
  const currentMessageHandlerRef = useRef<((event: MessageEvent) => void) | null>(null)
  const currentErrorHandlerRef = useRef<((event: ErrorEvent) => void) | null>(null)

  /** 清理事件监听器 */
  const cleanupHandlers = useCallback(() => {
    const worker = workerRef.current
    if (worker && currentMessageHandlerRef.current) {
      worker.removeEventListener('message', currentMessageHandlerRef.current)
      currentMessageHandlerRef.current = null
    }
    if (worker && currentErrorHandlerRef.current) {
      worker.removeEventListener('error', currentErrorHandlerRef.current)
      currentErrorHandlerRef.current = null
    }
  }, [])

  /** 初始化 Worker */
  useEffect(() => {
    workerRef.current = new Worker(new URL('../../worker/worker.ts', import.meta.url), { type: 'module' })
    return () => {
      cleanupHandlers()
      workerRef.current?.terminate()
      workerRef.current = null
    }
  }, [cleanupHandlers])

  /** 主解析函数 */
  const parseZip = useCallback((file: File): Promise<WorkoutResponse> => {
    return new Promise((resolve, reject) => {
      const worker = workerRef.current
      if (!worker) return reject(new Error('Worker 未初始化'))

      // 清理之前的事件监听器（如果存在）
      cleanupHandlers()

      // 设置新的 resolve/reject 引用
      resolveRef.current = resolve
      rejectRef.current = reject
      setProgress({ value: 0, text: '开始解析...' })
      setLogs([])

      // 创建消息处理函数
      const handleMessage = (event: MessageEvent) => {
        const { type, ...payload } = event.data
        switch (type) {
          case 'progress':
            setProgress({ value: payload.value, text: payload.text })
            break
          case 'log':
            setLogs((prev) => [...prev, payload.text])
            break
          case 'error':
            setLogs((prev) => [...prev, `❌ ${payload.message}`])
            break
          case 'done':
            // 清理事件监听器
            cleanupHandlers()
            if (payload.success && resolveRef.current) {
              resolveRef.current(payload.data)
            } else if (rejectRef.current) {
              rejectRef.current(new Error(payload.message || '解析失败'))
            }
            resolveRef.current = null
            rejectRef.current = null
            break
        }
      }

      // 创建错误处理函数
      const handleError = (event: ErrorEvent) => {
        const errorMessage = event.message || 'Worker 发生未知错误'
        cleanupHandlers()
        setLogs((prev) => [...prev, `❌ ${errorMessage}`])
        if (rejectRef.current) {
          rejectRef.current(new Error(errorMessage))
        }
        resolveRef.current = null
        rejectRef.current = null
      }

      // 保存引用并添加监听器
      currentMessageHandlerRef.current = handleMessage
      currentErrorHandlerRef.current = handleError
      worker.addEventListener('message', handleMessage)
      worker.addEventListener('error', handleError)

      // 发送文件到 Worker
      worker.postMessage(file)
    })
  }, [cleanupHandlers])

  /** 停止解析 */
  const stopParse = useCallback(() => {
    // 清理事件监听器
    cleanupHandlers()
    
    // 拒绝当前的 Promise
    if (rejectRef.current) {
      rejectRef.current(new Error('用户取消解析'))
    }
    resolveRef.current = null
    rejectRef.current = null
    
    // 更新 UI 状态
    setProgress({ value: 0, text: '已取消' })
    setLogs((prev) => [...prev, '⚠️ 用户取消解析'])
  }, [cleanupHandlers])

  /** 彻底重置 Worker */
  const resetWorker = useCallback(() => {
    stopParse()
    cleanupHandlers()
    workerRef.current?.terminate()
    workerRef.current = new Worker(new URL('../../worker/worker.ts', import.meta.url), { type: 'module' })
  }, [stopParse, cleanupHandlers])

  return { progress, logs, parseZip, stopParse, resetWorker }
}
