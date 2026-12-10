use quick_xml::events::Event;

use crate::xml::handlers::handler::XmlHandler;
use crate::xml::workout::types::{Workout, WorkoutSummary};
use crate::xml::workout::parser::{parse_workout_start, parse_workout_statistics};

/// Workout XML 事件处理器
/// 负责处理 <Workout> 和 <WorkoutStatistics> 标签
pub struct WorkoutHandler {
  pub workouts: Vec<WorkoutSummary>,
  pub workout_count: usize,
  current: Option<Workout>,
}

impl WorkoutHandler {
  /// 创建新的 WorkoutHandler
  pub fn new(_progress: &crate::util::ProgressReporter) -> Self {
    Self {
      workouts: Vec::new(),
      workout_count: 0,
      current: None,
    }
  }
}

impl Default for WorkoutHandler {
  fn default() -> Self {
    Self {
      workouts: Vec::new(),
      workout_count: 0,
      current: None,
    }
  }
}

impl XmlHandler for WorkoutHandler {
  fn on_start(&mut self, e: &Event) {
    match e {
      Event::Start(e) if e.name().as_ref() == b"Workout" => {
        self.workout_count += 1;
        self.current = parse_workout_start(e);
      }
      Event::Start(e) | Event::Empty(e) if e.name().as_ref() == b"WorkoutStatistics" => {
        if let Some(w) = self.current.as_mut() {
          parse_workout_statistics(e, w);
        }
      }
      _ => {}
    }
  }

  fn on_end(&mut self, e: &Event) {
    if let Event::End(e) = e {
      if e.name().as_ref() == b"Workout" {
        if let Some(w) = self.current.take() {
          self.workouts.push(w.into_summary());
        }
      }
    }
  }
}

