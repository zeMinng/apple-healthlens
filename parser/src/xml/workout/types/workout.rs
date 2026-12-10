use super::statistics::{WorkoutStatistics, HeartRate, RunningSpeed};
use super::summary::WorkoutSummary;

/// 解析阶段的运动数据（中间状态）
/// 用于在 XML 解析过程中临时存储数据
#[derive(Debug, Default)]
pub struct Workout {
  // 基础元数据
  pub workout_type: String,
  pub duration: i64,
  pub _duration_unit: String,
  pub source_name: String,
  pub _creation_date: String,
  pub start_date: String,
  pub end_date: String,
  pub start_ts: i64,
  pub end_ts: Option<i64>, // 解析阶段记录结束时间戳，方便算时长

  pub distance: Option<f64>,
  pub energy: Option<f64>,

  pub avg_hr: Option<f64>,  // 平均心率
  pub min_hr: Option<f64>,  // 最小心率
  pub max_hr: Option<f64>,  // 最大心率

  pub avg_speed: Option<f64>,  // 平均配速
  pub min_speed: Option<f64>,  // 最小配速
  pub max_speed: Option<f64>,  // 最大配速
  pub speed_unit: String,       // 配速单位
}

impl Workout {
  /// 将解析阶段的 Workout 转换为最终输出的 WorkoutSummary
  pub fn into_summary(self) -> WorkoutSummary {
    WorkoutSummary {
      workout_type: self.workout_type,
      source_name: self.source_name,
      duration: self.duration,
      start_date: self.start_date,
      end_date: self.end_date,
      start_ts: self.start_ts,
      distance: self.distance,
      energy: self.energy,
      statistics: Some(WorkoutStatistics {
        heart_rate: Some(HeartRate {
          average: self.avg_hr.unwrap_or(0.0),
          min: self.min_hr.unwrap_or(0.0),
          max: self.max_hr.unwrap_or(0.0),
          unit: "count/min".to_string(),
        }),
        running_speed: Some(RunningSpeed {
          average: self.avg_speed.unwrap_or(0.0),
          min: self.min_speed.unwrap_or(0.0),
          max: self.max_speed.unwrap_or(0.0),
          unit: self.speed_unit,
        }),
        ..Default::default() // 其他字段（如距离、能量）使用默认值 None
      }),
    }
  }
}

