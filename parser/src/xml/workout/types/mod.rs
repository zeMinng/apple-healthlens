pub mod statistics;
pub mod workout;
pub mod summary;

// 统一导出
pub use statistics::{WorkoutStatistics, Quantity, HeartRate};
pub use workout::Workout;
pub use summary::WorkoutSummary;

