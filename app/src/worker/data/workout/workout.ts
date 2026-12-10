import type { RawWorkoutData, TransformedWorkoutData } from './type/workoutTypes'

/**
 * 转换单个运动记录
 */
function transformWorkoutItem(raw: RawWorkoutData): TransformedWorkoutData {
  return {
    id: `${raw.sourceName || 'Unknown'}_${raw.startDate || ''}`,
    type: raw.workoutActivityType?.replace('HKWorkoutActivityType', '') || 'Unknown',
    startDate: raw.startDate || '',
    endDate: raw.endDate || '',
    duration: parseFloat(String(raw.duration || 0)),
    distance: parseFloat(String(raw.totalDistance?.value || 0)),
    energy: parseFloat(String(raw.totalEnergyBurned?.value || 0)),
  }
}

/**
 * 批量转换运动数据
 * @param records 原始运动记录数组或单个记录
 * @param onProgress 进度回调函数（可选）
 * @returns 转换后的运动数据数组
 */
export function transformWorkoutData(
  records: RawWorkoutData | RawWorkoutData[],
  onProgress?: (progress: number, text: string) => void
): TransformedWorkoutData[] {
  // 统一转换为数组
  const workoutArray = Array.isArray(records) ? records : records ? [records] : []

  if (workoutArray.length === 0) {
    return []
  }

  // 批量转换，支持进度更新
  const transformed = workoutArray.map((raw, index) => {
    // 每处理 100 条或最后一条时更新进度
    if (onProgress && (index % 100 === 0 || index === workoutArray.length - 1)) {
      const progress = (index + 1) / workoutArray.length
      onProgress(progress, `转换中 ${index + 1}/${workoutArray.length}`)
    }

    try {
      return transformWorkoutItem(raw)
    } catch {
      // 返回一个默认值，避免整个转换失败
      return {
        id: `Error_${index}`,
        type: 'Unknown',
        startDate: '',
        endDate: '',
        duration: 0,
        distance: 0,
        energy: 0,
      }
    }
  })

  return transformed
}

