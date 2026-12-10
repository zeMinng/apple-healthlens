/**
 * Day.js 全局配置入口
 * 
 * 使用规范：
 * - 禁止直接 `import dayjs from 'dayjs'`
 * - 必须从 `@/plugins/dayJs` 引入
 *
 * 示例：
 * import dayjs from '@/plugins/dayJs'
 * dayjs().format('YYYY-MM-DD')
 */

import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

// import utc from 'dayjs/plugin/utc'
// import timezone from 'dayjs/plugin/timezone'
// dayjs.extend(utc)
// dayjs.extend(timezone)
// dayjs.tz.setDefault('Asia/Shanghai')

dayjs.locale('zh-cn')
dayjs.extend(duration)
dayjs.extend(relativeTime)


/**
 * 格式化训练时长。注意：超过 24 小时会重置
 * @param seconds 秒数
 * @returns 格式化后的字符串
 */
export const formatDuration = (seconds: number): string => {
  return dayjs.duration(seconds || 0, 'seconds').format('HH:mm:ss')
}

/**
 * 将带有时区偏移的时间字符串转为 YYYY-MM-DD HH:mm:ss
 * @param dateStr 原始时间字符串 "2025-05-07 19:53:23 +0800"
 * @returns 格式化后的字符串 "2025-05-07 19:53:23"
 */
export const formatDateTime = (dateStr: string | Date): string => {
  if (!dateStr) return '-'
  const d = dayjs(dateStr)
  if (!d.isValid()) return '无效日期'
  return d.format('YYYY-MM-DD HH:mm:ss')
}

/**
 * 格式化相对时间显示
 * @param dateStr 原始时间字符串 "2025-05-07 19:53:23 +0800"
 * @returns 相对时间字符串 "3 天前"
 * 逻辑：
 * - 24小时内：显示相对时间（如 3小时前）
 * - 昨天：显示 昨天 19:30
 * - 一周内：显示相对天数（如 5天前）
 * - 超过一周：显示具体日期 2025/05/07
 */
export const formatRelativeTime = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '-'
  const target = dayjs(dateStr)
  // 判断日期是否合法
  if (!target.isValid()) return '无效日期'

  const now = dayjs()
  if (target.isAfter(now)) {
    return target.format('YYYY/MM/DD')
  }

  // 计算差异（注意：diff 默认是下取整）
  const diffHours = now.diff(target, 'hour')
  const diffDays = now.diff(target, 'day')
  // 3. 智能分段逻辑
  // 情况 A：24 小时以内 (例如：3分钟前, 5小时前)
  if (diffHours < 24 && diffHours >= 0) {
    return target.fromNow()
  }
  // 情况 B：昨天 (判断是否为自然日的昨天，比 diffDays 更准确)
  if (now.subtract(1, 'day').isSame(target, 'day')) {
    return target.format('昨天 HH:mm')
  }
  // 情况 C：一周以内 (2天前 ~ 6天前)
  if (diffDays < 7 && diffDays > 0) {
    return target.fromNow()
  }
  // 情况 D：超过一周 或 未来的时间
  return target.format('YYYY/MM/DD')
}

export default dayjs
