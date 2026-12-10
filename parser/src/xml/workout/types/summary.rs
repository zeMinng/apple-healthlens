use serde::Serialize;

use super::statistics::WorkoutStatistics;

/// 最终输出的运动数据摘要
/// 用于序列化为 JSON 返回给前端
#[derive(Serialize)]
pub struct WorkoutSummary {
  pub workout_type: String, // 运动类型
  pub duration: i64, // 最终展示用时，单位秒
  pub source_name: String, // 来源设备名称
  pub start_date: String, // 开始时间
  pub end_date: String, // 结束时间
  pub start_ts: i64, // 暂时不用，表示的是开始时间戳
  pub distance: Option<f64>, // 距离
  pub energy: Option<f64>,
  pub statistics: Option<WorkoutStatistics>,
}

