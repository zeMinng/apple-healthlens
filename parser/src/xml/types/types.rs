use serde::Serialize;

use crate::xml::workout::WorkoutSummary;

#[derive(Default, Serialize)]
pub struct ParseResult {
  pub workout_count: usize,
  pub workouts: Vec<WorkoutSummary>,
}

// #[derive(Serialize)]
// pub struct DayValue {
//   pub date: String, // YYYY-MM-DD
//   pub value: f64,
// }

// #[derive(Serialize)]
// pub struct TimeValue {
//   pub ts: i64,      // unix 秒
//   pub value: f64,
// }
