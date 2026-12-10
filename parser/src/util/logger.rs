#![allow(dead_code)]
use wasm_bindgen::JsValue;
use web_sys::console;

/// 打印普通信息 (console.log)
/// 
/// 使用示例: 
/// logger::info("解析开始");
/// logger::info(&format!("文件名: {}", name));
pub fn info(msg: impl AsRef<str>) {
  console::log_1(&JsValue::from_str(msg.as_ref()));
}

/// 打印警告信息 (console.warn)
/// 会在浏览器控制台显示黄色警告
pub fn warn(msg: impl AsRef<str>) {
  console::warn_1(&JsValue::from_str(msg.as_ref()));
}

/// 打印错误信息 (console.error)
/// 会在浏览器控制台显示红色错误，并包含堆栈追踪
pub fn error(msg: impl AsRef<str>) {
  console::error_1(&JsValue::from_str(msg.as_ref()));
}

/// (可选) 打印调试信息 (console.debug)
pub fn debug(msg: impl AsRef<str>) {
  console::debug_1(&JsValue::from_str(msg.as_ref()));
}
