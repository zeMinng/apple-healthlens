import type { Workout } from './workout'

// 定义 API 返回的整体数据结构
export interface WorkoutResponse {
  workout_count: number;
  workouts: Workout[];
}

export * from './workout'
