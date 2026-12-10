use serde::Serialize;

/// 运动统计数据
#[derive(Serialize, Default)]
pub struct WorkoutStatistics {
  pub distance_walking_running: Option<Quantity>, // 步行/跑步距离
  pub active_energy_burned: Option<Quantity>,     // 活动能量
  pub basal_energy_burned: Option<Quantity>,      // 基础能量
  pub heart_rate: Option<HeartRate>,             // 心率
  pub running_speed: Option<RunningSpeed>,       // 配速
}

/// 数量统计（距离、能量等）
#[derive(Serialize)]
pub struct Quantity {
  pub sum: f64,
  pub unit: String,
}

/// 心率统计
#[derive(Serialize)]
pub struct HeartRate {
  pub average: f64,
  pub min: f64,
  pub max: f64,
  pub unit: String,
}

/// 配速统计
#[derive(Serialize)]
pub struct RunningSpeed {
  pub average: f64,
  pub min: f64,
  pub max: f64,
  pub unit: String,
}

