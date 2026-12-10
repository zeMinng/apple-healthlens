import { createPersistedStore } from '@/store'
import type { WorkoutStore } from '@/store/type'

export const useWorkoutStore = createPersistedStore<WorkoutStore>(
  'workout',
  (set, get) => ({
    workoutData: {
      workout_count: 0,
      workouts: [],
    },
    hasWorkoutCache: false, // 用于标记是否有缓存
    initCacheFlag: () => {
      const { workoutData } = get()
      set({
        hasWorkoutCache: workoutData.workouts.length > 0,
      })
    },

    setWorkoutData: (data) => {
      set({ workoutData: data })
    },

    clearWorkoutData: () => {
      set({
        workoutData: { workout_count: 0, workouts: [] },
        hasWorkoutCache: false,
      })
    },

    getWorkoutData: () => {
      return get().workoutData
    },
  })
)
