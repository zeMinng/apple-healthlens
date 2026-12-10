use std::io::{Read, BufReader};
use quick_xml::Reader;
use quick_xml::events::Event;

use crate::unzip::CustomResult;
use crate::xml::handlers::handler::XmlHandler;
use crate::xml::workout::WorkoutHandler;
use crate::xml::types::types::ParseResult;
use crate::util::{logger, ProgressReporter, ProgressPhase};

pub fn parse_export_xml<R: Read>(reader: R, progress: &ProgressReporter) -> CustomResult<ParseResult> {
  logger::info("XML: parse_export_xml 函数开始执行。");

  let reader = BufReader::new(reader);
  let mut xml = Reader::from_reader(reader);
  xml.trim_text(true);

  let mut buf = Vec::new();

  // workout 实现模块
  let mut workout_handler = WorkoutHandler::new(progress);

  // 用于计算进度的计数器
  let mut event_count = 0u64;
  const PROGRESS_UPDATE_INTERVAL: u64 = 1000; // 每处理 1000 个事件更新一次进度

  loop {
    let event = xml.read_event_into(&mut buf)?;

    match &event {
      Event::Start(_) | Event::End(_) | Event::Empty(_) => {
        workout_handler.on_start(&event);
        workout_handler.on_end(&event);
        
        event_count += 1;
        // 定期更新进度（基于事件数量估算）
        if event_count % PROGRESS_UPDATE_INTERVAL == 0 {
          // 使用 workout 数量来估算进度（假设每个 workout 大约需要处理 100 个事件）
          let estimated_total_events = workout_handler.workout_count * 100;
          let stage_progress = if estimated_total_events > 0 {
            (event_count as f64 / estimated_total_events.max(1) as f64 * 100.0).min(95.0)
          } else {
            (event_count as f64 / 10000.0 * 100.0).min(95.0) // 默认假设最多 10000 个事件
          };
          progress.report(
            ProgressPhase::ParseXml,
            Some(stage_progress),
            &format!("已解析 {} 个运动记录，处理了 {} 个 XML 事件", workout_handler.workout_count, event_count)
          );
        }
      }
      Event::Eof => break,
      _ => {}
    }

    buf.clear();
  }

  // 完成解析
  progress.report(
    ProgressPhase::ParseXml,
    Some(100.0),
    &format!("XML 解析完成，共解析 {} 个运动记录", workout_handler.workout_count)
  );

  Ok(ParseResult {
    workout_count: workout_handler.workout_count,
    workouts: workout_handler.workouts,
  })
}
