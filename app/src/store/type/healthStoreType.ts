import type { WorkoutResponse } from '@/type'

export interface WorkoutStore {
  workoutData: WorkoutResponse
  hasWorkoutCache: boolean
  
  initCacheFlag: () => void
  setWorkoutData: (data: WorkoutResponse) => void
  clearWorkoutData: () => void
  getWorkoutData: () => WorkoutResponse
}
