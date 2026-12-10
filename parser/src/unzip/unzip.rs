use std::io::{Cursor, Read};
use zip::ZipArchive;

use crate::util::{decode_filename, logger, ProgressReporter, ProgressPhase};

// 定义一个自定义错误类型，方便模块内部和外部传递错误
// 这里我们使用 Box<dyn std::error::Error> 来涵盖 io::Error 和 zip::Error
pub type CustomResult<T> = Result<T, Box<dyn std::error::Error>>;

/// 核心函数：接收字节数据，解压 ZIP 并提取 export.xml 的内容。
/// 返回：XML 文件的内容字符串 CustomResult<ZipArchive<Cursor<Vec<u8>>>>
pub fn unzip_file<F, R>(zip_bytes: Vec<u8>, progress: &ProgressReporter, mut processor: F) -> CustomResult<R> 
where 
  F: FnMut(&mut dyn Read) -> CustomResult<R>
{
  // 1. 创建 Cursor
  let cursor = Cursor::new(zip_bytes);
  // 2. 创建 ZipArchive
  let mut zip = ZipArchive::new(cursor)?;
  let zip_len = zip.len();

  logger::info(&format!("UNZIP: 开始扫描，zip中包含 {} 个文件。", zip_len));
  progress.report(ProgressPhase::Unzip, Some(10.0), &format!("正在扫描 ZIP 文件，共 {} 个文件", zip_len));

  // 3. 查找并读取 export.xml
  for i in 0..zip_len {
    // 小进度：扫描文件进度
    let scan_progress = 10.0 + (i as f64 / zip_len as f64) * 80.0; // 10% - 90%
    progress.report(ProgressPhase::Unzip, Some(scan_progress), &format!("正在检查文件 {}/{}", i + 1, zip_len));
    
    let mut file = zip.by_index(i)?;
    let raw_name_bytes = file.name_raw();
    let file_name = decode_filename(raw_name_bytes);

    if file_name.ends_with("export.xml") || file_name.ends_with("导出.xml") {
      // 进一步安全检查：确保不是名为 "not_export.xml" 的文件
      // 只要文件名以 /export.xml 结尾，或者完全等于 export.xml
      let is_target = file_name == "export.xml" 
                    || file_name == "导出.xml" 
                    || file_name.ends_with("/export.xml") 
                    || file_name.ends_with("/导出.xml")
                    // Windows 系统可能会用反斜杠，虽然 ZIP 标准是正斜杠，为了保险：
                    || file_name.ends_with("\\导出.xml")
                    || file_name.ends_with("\\export.xml");

      if is_target {
        progress.report(ProgressPhase::Unzip, Some(90.0), &format!("找到目标文件: {}", file_name));
        let result = processor(&mut file)?;
        progress.report(ProgressPhase::Unzip, Some(100.0), "解压完成");
        logger::warn("流式处理完成！");
        return Ok(result);
      }
    }
  }
  let err_msg = format!("错误：未在 ZIP 中找到 'export.xml' 或 '导出.xml' (已检查 {} 个文件)。", zip_len);
  logger::error(&err_msg);
  Err(Box::<dyn std::error::Error>::from(err_msg))
}
