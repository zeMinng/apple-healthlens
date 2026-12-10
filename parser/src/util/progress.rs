use wasm_bindgen::JsValue;
use js_sys::Function;

/// 进度阶段枚举
#[derive(Clone, Copy, PartialEq)]
pub enum ProgressPhase {
  /// 数据准备阶段
  Prepare,
  /// ZIP 解压阶段
  Unzip,
  /// XML 解析阶段
  ParseXml,
  /// 完成阶段
  Complete,
}

impl ProgressPhase {
  /// 获取阶段名称
  pub fn name(&self) -> &'static str {
    match self {
      ProgressPhase::Prepare => "prepare",
      ProgressPhase::Unzip => "unzip",
      ProgressPhase::ParseXml => "parse_xml",
      ProgressPhase::Complete => "complete",
    }
  }

  /// 获取阶段显示名称
  pub fn display_name(&self) -> &'static str {
    match self {
      ProgressPhase::Prepare => "数据准备",
      ProgressPhase::Unzip => "解压文件",
      ProgressPhase::ParseXml => "解析 XML",
      ProgressPhase::Complete => "完成",
    }
  }

  /// 获取阶段的基础进度百分比（大进度）
  #[allow(dead_code)]
  pub fn base_progress(&self) -> f64 {
    match self {
      ProgressPhase::Prepare => 0.0,
      ProgressPhase::Unzip => 10.0,
      ProgressPhase::ParseXml => 30.0,
      ProgressPhase::Complete => 100.0,
    }
  }

  /// 获取阶段的进度范围
  pub fn progress_range(&self) -> (f64, f64) {
    match self {
      ProgressPhase::Prepare => (0.0, 10.0),
      ProgressPhase::Unzip => (10.0, 30.0),
      ProgressPhase::ParseXml => (30.0, 100.0),
      ProgressPhase::Complete => (100.0, 100.0),
    }
  }
}

/// 进度信息结构
pub struct ProgressInfo {
  /// 阶段
  pub phase: ProgressPhase,
  /// 整体进度百分比 (0-100)
  pub overall_progress: f64,
  /// 阶段内进度百分比 (0-100)，可选
  pub stage_progress: Option<f64>,
  /// 进度消息
  pub message: String,
}

/// 进度报告器
/// 用于向 JavaScript 报告解析进度
pub struct ProgressReporter {
  callback: Option<Function>,
}

impl ProgressReporter {
  /// 创建新的进度报告器
  pub fn new(callback: Option<Function>) -> Self {
    Self { callback }
  }

  /// 获取回调函数的克隆（用于创建新的报告器）
  #[allow(dead_code)]
  pub fn callback(&self) -> Option<Function> {
    self.callback.clone()
  }

  /// 报告进度
  /// 
  /// # 参数
  /// - `phase`: 当前阶段
  /// - `stage_progress`: 阶段内进度 (0-100)，如果为 None 则使用阶段的基础进度
  /// - `message`: 进度消息
  pub fn report(&self, phase: ProgressPhase, stage_progress: Option<f64>, message: impl Into<String>) {
    if let Some(_) = self.callback {
      let (base, max) = phase.progress_range();
      let stage_pct = stage_progress.unwrap_or(0.0).clamp(0.0, 100.0);
      
      // 计算整体进度：基础进度 + (阶段进度范围 * 阶段内进度百分比)
      let overall_progress = if phase == ProgressPhase::Complete {
        100.0
      } else {
        base + (max - base) * (stage_pct / 100.0)
      };

      let progress_info = ProgressInfo {
        phase,
        overall_progress: overall_progress.clamp(0.0, 100.0),
        stage_progress: Some(stage_pct),
        message: message.into(),
      };

      self.emit(&progress_info);
    }
  }

  /// 报告大进度（仅阶段，无小进度）
  pub fn report_phase(&self, phase: ProgressPhase, message: impl Into<String>) {
    self.report(phase, None, message);
  }

  /// 发送进度信息到 JavaScript
  fn emit(&self, info: &ProgressInfo) {
    if let Some(ref callback) = self.callback {
      let phase_name = JsValue::from_str(info.phase.name());
      let phase_display = JsValue::from_str(info.phase.display_name());
      let overall = JsValue::from_f64(info.overall_progress);
      let stage = info.stage_progress.map_or(JsValue::NULL, |p| JsValue::from_f64(p));
      let message = JsValue::from_str(&info.message);

      // 创建进度对象
      let progress_obj = js_sys::Object::new();
      js_sys::Reflect::set(&progress_obj, &"phase".into(), &phase_name).ok();
      js_sys::Reflect::set(&progress_obj, &"phaseDisplay".into(), &phase_display).ok();
      js_sys::Reflect::set(&progress_obj, &"overallProgress".into(), &overall).ok();
      js_sys::Reflect::set(&progress_obj, &"stageProgress".into(), &stage).ok();
      js_sys::Reflect::set(&progress_obj, &"message".into(), &message).ok();

      // 调用回调函数
      if let Err(err) = callback.call1(&JsValue::NULL, &progress_obj) {
        web_sys::console::error_1(&JsValue::from_str(&format!("进度回调错误: {:?}", err)));
      }
    }
  }
}

