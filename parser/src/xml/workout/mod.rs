pub mod types;
pub mod parser;
pub mod handler;

// 统一导出，方便外部使用
pub use types::{Workout, WorkoutSummary, WorkoutStatistics, Quantity, HeartRate};
pub use handler::WorkoutHandler;
pub use parser::{parse_workout_start, parse_workout_statistics};

