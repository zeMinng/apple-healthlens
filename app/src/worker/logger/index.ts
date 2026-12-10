import { Logger } from './logger'
import { StageManager } from './stageManager'
import type { MessageType, MessagePayload } from './type/workerTypes'

/** 发送消息到主线程 */
export const post = <T extends MessageType>(type: T, payload: MessagePayload<T>) => {
  self.postMessage({ type, ...payload })
}

// 导出类
export { Logger, StageManager }

// 导出所有类型
export * from './type/workerTypes'
