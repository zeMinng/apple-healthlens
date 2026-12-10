use chrono::{DateTime, FixedOffset};

pub fn parse_ts(s: &str) -> Option<i64> {
  DateTime::parse_from_str(s, "%Y-%m-%d %H:%M:%S %z")
    .ok()
    .map(|dt| dt.timestamp())
}
