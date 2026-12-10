import { post } from './index'

/**
 * @description Logger（日志器）：负责“写字”给你看（进度旁边的文本日志）
 * @param verbose 详细日志
 * @param summary 摘要日志
 * @method log log(详细日志)
 * @method summaryLog summaryLog(关键节点日志)
 * @method getAll 获取所有日志
 */
export class Logger {
  private verbose: string[] = []
  private summary: string[] = []

  log(msg: string, level: 'verbose' | 'summary' = 'verbose') {
    const formatted = `[${new Date().toLocaleTimeString()}] ${msg}`
    this.verbose.push(formatted)
    if (level === 'summary') this.summary.push(formatted)
    post('log', { text: formatted, level })
  }

  summaryLog(msg: string) {
    this.log(msg, 'summary')
  }

  getAll() {
    return { verbose: this.verbose, summary: this.summary }
  }
}

