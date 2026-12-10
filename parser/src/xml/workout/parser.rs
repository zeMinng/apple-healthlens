use quick_xml::events::BytesStart;

use crate::xml::time::parse_ts;
use crate::xml::workout::types::Workout;

/// 解析 <Workout ...> 标签
pub fn parse_workout_start(e: &BytesStart) -> Option<Workout> {
  let mut w = Workout {
    ..Default::default()
  };
  let mut raw_duration = 0.0;

  for attr in e.attributes().flatten() {
    let val = attr.unescape_value().ok()?.into_owned();

    match attr.key.as_ref() {
      b"workoutActivityType" => w.workout_type = val,
      b"sourceName" => w.source_name = val,
      b"duration" => raw_duration = val.parse().unwrap_or(0.0),
      b"durationUnit" => {
        w.duration = match val.as_str() {
          "min" => (raw_duration * 60.0) as i64,
          "hr" => (raw_duration * 3600.0) as i64,
          "sec" => raw_duration as i64,
          _ => raw_duration as i64,
        };
      },
      b"startDate" => {
        w.start_ts = parse_ts(&val)?;
        w.start_date = val;
      },
      b"endDate" => {
        w.end_ts = parse_ts(&val);
        w.end_date = val;
      },
      _ => {}
    }
  }

  if w.duration == 0 {
    w.duration = raw_duration as i64;
  }

  Some(w)
}

/// 解析 <WorkoutStatistics ...> 标签
#[derive(Clone, Copy)]
enum StatKind {
  Distance,
  Energy,
  HeartRate,
  RunningSpeed,
  None,
}

pub fn parse_workout_statistics(e: &BytesStart, w: &mut Workout) {
  let mut kind = StatKind::None;
  let (mut sum, mut avg, mut min, mut max) = (None, None, None, None);

  for attr in e.attributes().flatten() {
    match attr.key.as_ref() {
      b"type" => kind = match attr.value.as_ref() {
        b"HKQuantityTypeIdentifierDistanceWalkingRunning" => StatKind::Distance,
        b"HKQuantityTypeIdentifierActiveEnergyBurned" => StatKind::Energy,
        b"HKQuantityTypeIdentifierHeartRate" => StatKind::HeartRate,
        b"HKQuantityTypeIdentifierRunningSpeed" => StatKind::RunningSpeed,
        _ => StatKind::None,
      },
      b"sum" => sum = parse_f64(&attr.value),
      b"average" => avg = parse_f64(&attr.value),
      b"minimum" => min = parse_f64(&attr.value),
      b"maximum" => max = parse_f64(&attr.value),
      _ => {}
    }
  }

  // 根据类型分发数据
  match kind {
    StatKind::Distance => w.distance = sum,
    StatKind::Energy => w.energy = sum,
    StatKind::HeartRate => {
      w.avg_hr = avg;
      w.min_hr = min;
      w.max_hr = max;
    }
    StatKind::RunningSpeed => {
      w.avg_speed = avg;
      w.min_speed = min;
      w.max_speed = max;
    }
    _ => {}
  }
}

// 高效的局部解析函数
fn parse_f64(v: &[u8]) -> Option<f64> {
  std::str::from_utf8(v).ok()?.parse().ok()
}

