/** ============ 数据转换类型定义 ============ */

/** 原始运动数据接口 */
export interface RawWorkoutData {
  sourceName?: string
  startDate?: string
  workoutActivityType?: string
  endDate?: string
  duration?: string | number
  totalDistance?: { value?: string | number }
  totalEnergyBurned?: { value?: string | number }
  [key: string]: any
}

/** 转换后的运动数据接口 */
export interface TransformedWorkoutData {
  id: string
  type: string
  startDate: string
  endDate: string
  duration: number
  distance: number
  energy: number
}

