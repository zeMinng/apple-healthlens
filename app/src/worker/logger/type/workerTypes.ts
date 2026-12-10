/** ============ Worker 消息类型定义 ============ */
export type MessageType = 'progress' | 'log' | 'done'

export interface ProgressPayload {
  value: number
  text: string
}

export interface LogPayload {
  text: string
  level?: 'verbose' | 'summary'
}

export interface DonePayload {
  success: boolean
  data?: any
  message?: string
}

export type MessagePayload<T extends MessageType> =
  T extends 'progress'
    ? ProgressPayload
    : T extends 'log'
      ? LogPayload
      : DonePayload
