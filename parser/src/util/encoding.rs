use encoding_rs::GBK;

/// 辅助函数：尝试将文件名字节解码为 UTF-8 或 GBK 字符串
/// 用于处理 ZIP 文件名中可能出现的中文乱码问题。
pub fn decode_filename(raw_name: &[u8]) -> String {
  // 1. 尝试使用 UTF-8 解码
  if let Ok(name_utf8) = std::str::from_utf8(raw_name) {
    return name_utf8.to_owned();
  }
  // 2. 尝试使用 GBK 解码
  let (decoded, _encoding_used, _had_errors) = GBK.decode(raw_name);
  decoded.into_owned()
}
