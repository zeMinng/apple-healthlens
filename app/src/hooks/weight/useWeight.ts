import { floor, round } from 'lodash-es'
import { type Workout } from '@/type'

/**
 * 计算并格式化配速，据apple官方精度差0.01"
 * @param workoutObj 训练数据对象
 * @param config 配置选项
 * @returns 格式化后的mm'ss'' 格式配速字符串，如 "5'30"/公里"
 */
export const getPace = (
  workoutObj: Workout,
  config?: { isKM?: boolean }
): string | number => {
  const { duration = 0, distance = 0 } = workoutObj
  const { isKM = false } = config || {}

  if (distance <= 0 || duration <= 0) return '-'

  const paceInSeconds = duration / distance
  let minutes = floor(paceInSeconds / 60)
  let seconds = round(paceInSeconds % 60)

  // 处理 60 秒进位
  if (seconds === 60) {
    minutes += 1
    seconds = 0
  }

  if (isKM) {
    /**
     * 公式：$Pace_{decimal} = 分 + (秒 / 60)$
     * 10'07'' 转换为 10 + 7/60 约等于 10.12 分钟/公里。
     */
    return minutes + (floor(seconds / 60, 2))
  }

  /** 正常返回 mm'ss'' 格式 */
  return `${minutes}'${seconds.toString().padStart(2, '0')}"/公里`
}


/**
 * 计算每日综合 EF 值
 * 公式：每日综合 EF = [(S1 × D1) + (S2 × D2) + ...] / [(H1 × D1) + (H2 × D2) + ...]
 * 其中：
 * - S: 速度 (Speed)，单位：米/秒
 * - H: 心率 (Heart Rate)，单位：次/分
 * - D: 距离 (Distance)，单位：米
 * 
 * @param workouts 某一天的所有跑步训练记录数组
 * @returns 每日综合 EF 值，如果数据不足则返回 null
 */
export const DailyComprehensiveEf = (workouts: Workout[]): number | null => {
  if (!workouts || workouts.length === 0) {
    return null
  }

  let sumSpeedDistance = 0  // (S1 × D1) + (S2 × D2) + ...
  let sumHeartRateDistance = 0  // (H1 × D1) + (H2 × D2) + ...

  for (const workout of workouts) {
    const { distance = 0, duration = 0, statistics } = workout

    // 跳过无效数据
    if (distance <= 0 || duration <= 0) {
      continue
    }

    // 计算速度 S = distance / duration (米/秒)
    // const speed = distance / duration
    const speed = 1000 / (getPace(workout, { isKM: true }) as number)
    // console.log('%c [ speed ]-72', 'font-size:13px; background:pink; color:#bf2c9f;', speed)

    // 获取心率 H (次/分)
    const heartRate = statistics?.heart_rate?.average

    // 如果缺少心率数据，跳过这条记录
    if (!heartRate || heartRate <= 0) {
      continue
    }
    // console.log('%c [ distance ]-84', 'font-size:13px; background:pink; color:#bf2c9f;', distance)

    // 累加 (S × D) 和 (H × D)
    sumSpeedDistance += speed * distance
    // console.log('%c [ sumSpeedDistance ]-84', 'font-size:13px; background:pink; color:#bf2c9f;', sumSpeedDistance)
    sumHeartRateDistance += heartRate * distance
    // console.log('%c [ heartRate ]-87', 'font-size:13px; background:pink; color:#bf2c9f;', heartRate)
  }

  // 如果分母为 0，返回 null
  if (sumHeartRateDistance === 0) {
    return null
  }

  // 计算每日综合 EF
  const dailyEF = sumSpeedDistance / sumHeartRateDistance
  // console.log('%c [ dailyEF ]-97', 'font-size:13px; background:pink; color:#bf2c9f;', dailyEF)

  return dailyEF
}