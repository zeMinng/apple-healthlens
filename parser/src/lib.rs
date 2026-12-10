use js_sys::Uint8Array;
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsValue;
use web_sys::console;
use js_sys::Function;

mod util;
mod unzip;
mod xml;
use crate::util::logger;
use crate::util::{ProgressReporter, ProgressPhase};
use crate::xml::{parse_export_xml};

fn js_error<E: std::fmt::Display>(e: E) -> JsValue {
  let error_msg = format!("WASM 错误：{}", e);
  console::error_1(&JsValue::from_str(&error_msg));
  JsValue::from_str(&error_msg)
}

/// 主 WASM 接口：解析 ZIP → 解析 XML → 返回 JSON
/// 
/// # 参数
/// - `bytes`: ZIP 文件的字节数据
/// - `on_progress`: 可选的进度回调函数，接收进度对象：`{ phase, phaseDisplay, overallProgress, stageProgress, message }`
#[wasm_bindgen]
pub fn health_parser(bytes: Uint8Array, on_progress: Option<Function>) -> Result<JsValue, JsValue> {
  // --- 调试日志 ---
  logger::info("WASM: health_parser 函数开始执行。");
  logger::info(&format!("WASM: 接收到字节数据，长度为 {} 字节。", bytes.length()));
  
  // 创建进度报告器
  let progress = ProgressReporter::new(on_progress);
  
  // 大进度：数据准备阶段
  progress.report_phase(ProgressPhase::Prepare, "正在准备数据...");
  
  // 1. 数据准备
  let vec_bytes = bytes.to_vec();
  progress.report(ProgressPhase::Prepare, Some(100.0), "数据准备完成");

  // 大进度：解压阶段
  progress.report_phase(ProgressPhase::Unzip, "开始解压 ZIP 文件...");

  // 阶段 1：解压 export.xml
  let parse_result = unzip::unzip_file(vec_bytes, &progress, |xml_reader| {
    logger::info("WASM: 阶段 1 (解压 export.xml / 导出.xml ) 完成。");
    
    // 大进度：XML 解析阶段
    progress.report_phase(ProgressPhase::ParseXml, "开始解析 XML 数据...");
    
    let result = parse_export_xml(xml_reader, &progress)?;
    Ok(result)
  })
  .map_err(|e| js_error(e))?;

  // 大进度：完成阶段
  progress.report_phase(ProgressPhase::Complete, "解析完成！");

  serde_wasm_bindgen::to_value(&parse_result)
    .map_err(|e| js_error(e))
}
