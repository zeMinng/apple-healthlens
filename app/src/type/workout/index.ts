export interface Workout {
  workout_type?: WorkoutType  // 运动类型
  duration?: number  // 最终展示用时，单位秒
  source_name?: string  // 来源设备名称
  start_date?: string  // 开始时间
  end_date?: string  // 结束时间
  start_ts?: number  // 暂时不用，表示的是开始时间戳
  distance?: number // 距离
  energy?: number  // 能量
  statistics?: WorkoutStatistics  // 运动统计
}

export type WorkoutType = 
  | 'HKWorkoutActivityTypeWalking'            // 步行 (室内外)
  | 'HKWorkoutActivityTypeRunning'            // 跑步 (室内外)
  | 'HKWorkoutActivityTypeTableTennis'        // 乒乓球
  | 'HKWorkoutActivityTypeTaiChi'             // 太极
  | 'HKWorkoutActivityTypeCooldown'           // 整理放松
  | 'HKWorkoutActivityTypeMindAndBody'        // 舒缓冥想类运动
  | 'HKWorkoutActivityTypeCycling'            // 骑行
  | 'HKWorkoutActivityTypeSwimming'           // 游泳
  | 'HKWorkoutActivityTypeHiking'             // 徒步
  | 'HKWorkoutActivityTypeFunctionalStrengthTraining' // 功能性力量训练 (如壶铃、全身性动作)
  | 'HKWorkoutActivityTypeTraditionalStrengthTraining' // 传统力量训练 (如撸铁、器械)
  | 'HKWorkoutActivityTypeYoga'               // 瑜伽
  | 'HKWorkoutActivityTypeHIIT'               // 高强度间歇训练
  | 'HKWorkoutActivityTypeElliptical'         // 椭圆机
  | 'HKWorkoutActivityTypeStairClimbing'      // 爬楼梯
  | 'HKWorkoutActivityTypeCoreTraining'       // 核心训练 (腹部等)
  | 'HKWorkoutActivityTypeOther';             // 其他运动

export const WorkoutTypeDisplay: Record<WorkoutType | string, { label: string; icon: string, color: string }> = {
  // --- 有氧耐力类 (活力绿/天蓝) ---
  HKWorkoutActivityTypeWalking: { label: '步行', icon: '🚶', color: '#52c41a' },
  HKWorkoutActivityTypeRunning: { label: '跑步', icon: '🏃', color: '#13c2c2' },
  HKWorkoutActivityTypeCycling: { label: '骑行', icon: '🚴', color: '#1890ff' },
  HKWorkoutActivityTypeSwimming: { label: '游泳', icon: '🏊', color: '#0050b3' },
  HKWorkoutActivityTypeHiking: { label: '徒步', icon: '🥾', color: '#389e0d' },
  // --- 力量与高能类 (热血红/橙) ---
  HKWorkoutActivityTypeFunctionalStrengthTraining: { label: '功能性力量训练', icon: '⚡', color: '#f5222d' },
  HKWorkoutActivityTypeTraditionalStrengthTraining: { label: '传统力量训练', icon: '🏋️', color: '#cf1322' },
  HKWorkoutActivityTypeHIIT: { label: 'HIIT', icon: '🔥', color: '#fa541c' },
  HKWorkoutActivityTypeCoreTraining: { label: '核心训练', icon: '🦾', color: '#fa8c16' },
  // --- 身心调节类 (静谧紫/靛蓝) ---
  HKWorkoutActivityTypeYoga: { label: '瑜伽', icon: '🧘', color: '#722ed1' },
  HKWorkoutActivityTypeMindAndBody: { label: '舒缓冥想', icon: '✨', color: '#eb2f96' },
  HKWorkoutActivityTypeCooldown: { label: '整理放松', icon: '🌬️', color: '#1677ff' },
  HKWorkoutActivityTypeTaiChi: { label: '太极', icon: '☯️', color: '#595959' },
  // --- 专项/器械类 (明亮色) ---
  HKWorkoutActivityTypeTableTennis: { label: '乒乓球', icon: '🏓', color: '#faad14' },
  HKWorkoutActivityTypeElliptical: { label: '椭圆机', icon: '🌀', color: '#2f54eb' },
  HKWorkoutActivityTypeStairClimbing: { label: '爬楼机', icon: '🪜', color: '#d46b08' },
  // --- 兜底 ---
  HKWorkoutActivityTypeOther: { label: '其他', icon: '🎯', color: '#8c8c8c' },
  unknown: { label: '未知运动', icon: '❓', color: '#bfbfbf' },
}
export const getWorkoutLabel = (type: string, showIcon: boolean = true): string => {
  const display = WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown']
  return `${showIcon ? display.icon : ''} ${display.label}`
}

export interface WorkoutStatistics {
  distance_walking_running?: Quantity | null, // 步行/跑步距离
  active_energy_burned?: Quantity | null,      // 活动能量
  basal_energy_burned?: Quantity | null,      // 基础能量
  heart_rate?: HeartRate | null,              // 心率信息（可选）
  running_speed?: RunningSpeed | null,        // 配速信息（可选）
}

export interface Quantity {
  sum: number,    // 数值
  unit: string,    // 单位
}

export interface HeartRate {
  average: number, // 平均心率
  max: number,     // 最大心率
  min: number,     // 最小心率
  unit: string     // 单位
}

export interface RunningSpeed {
  average: number, // 平均配速
  max: number,      // 最大配速
  min: number,      // 最小配速
  unit: string      // 单位
}