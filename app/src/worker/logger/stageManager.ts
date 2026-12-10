import { post } from './index'

/**
 * @description 进度系统，管理阶段与进度映射，统一汇总为0~1的整体进度
 * @param weights 权重
 * @param total 总权重
 * @param current 当前阶段
 * @param progressBase 进度基值
 * @param last 上次进度
 * @method set 设置阶段
 * @method update 更新进度
 */
export class StageManager {
  private weights: Record<string, number>
  private total: number
  private current: string
  private progressBase = 0
  private last = 0

  constructor(weights: Record<string, number>) {
    this.weights = weights
    this.total = Object.values(weights).reduce((a, b) => a + b, 0)
    this.current = Object.keys(weights)[0]
  }

  set(stage: keyof typeof this.weights, msg?: string) {
    const keys = Object.keys(this.weights)
    const index = keys.indexOf(stage as string)
    this.progressBase = keys
      .slice(0, index)
      .reduce((acc, key) => acc + this.weights[key] / this.total, 0)
    this.current = stage
    this.last = 0
    if (msg) post('log', { text: msg, level: 'summary' })
  }

  update(percent: number, text?: string) {
    const diff = Math.abs(percent - this.last)
    if (diff < 0.01 && percent < 1) return
    const ratio = this.weights[this.current] / this.total
    const value = this.progressBase + ratio * percent
    post('progress', {
      value: Number(Math.min(value, 1).toFixed(3)),
      text: text ?? this.current,
    })
    this.last = percent
  }
}
