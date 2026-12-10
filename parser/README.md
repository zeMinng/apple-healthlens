# health-stream-parser
苹果健康 App 数据分析 - 基于 Rust 的流式解析工具

## 前置条件
需提前配置以下环境依赖：

### 1. 安装 Rust 环境
参考官方指南完成安装：[Rust 环境安装教程](https://ziz0mtggli3.feishu.cn/docx/JalTdkmdror22Fx7Y65cC0T4nie)

### 2. 安装 wasm-bindgen 工具
用于 Rust 与 JS 交互的绑定生成（确保已安装 Rust 环境后执行）：
```bash
cargo install wasm-bindgen-cli
```

### 3. 安装 cargo-watch 热更新工具
```bash
cargo install cargo-watch
```

## 项目打包
### 1. 生产环境打包（优化体积 + 性能）
生成适用于线上部署的 WASM 包：
```bash
wasm-pack build --release --target web --out-dir ./dist/pro
```

### 2. 开发环境热更新（快速调试）

启动热更新监听（文件变动时自动重建开发包）：
```bash
cargo watch -s "wasm-pack build --target web --out-dir ./dist/dev --dev"

# 直接输出到前端，可被 vite 使用（在 parser/ 目录下执行）
cargo watch -s "wasm-pack build --target web --out-dir ../app/src/worker/wasm --dev"
```

## 命令说明
| 命令场景         | 核心参数说明                                                                 |
|------------------|------------------------------------------------------------------------------|
| 生产打包         | `--release`：开启优化编译（减小体积、提升性能）；`--out-dir ./dist/pro`：输出到生产环境目录 |
| 开发热更新       | `--dev`：关闭优化（加速编译速度，用于调试）；`--out-dir ./dist/dev`：输出到开发环境目录   |
| 通用参数         | `--target web`：生成浏览器兼容的 WASM 绑定（支持 ES 模块导入，适配前端工程化）       |

## 前端使用

### 进度回调功能

`health_parser` 函数支持进度回调，可以实时获取解析进度并在页面上显示。

**基础用法：**

```javascript
import init, { health_parser } from './path/to/health_parser.js';

// 初始化 WASM
await init();

// 读取文件
const file = document.getElementById('fileInput').files[0];
const arrayBuffer = await file.arrayBuffer();
const uint8Array = new Uint8Array(arrayBuffer);

// 定义进度回调
function onProgress(progressData) {
  // progressData 包含：
  // - phase: 阶段名称 ("prepare" | "unzip" | "parse_xml" | "complete")
  // - phaseDisplay: 阶段显示名称 ("数据准备" | "解压文件" | "解析 XML" | "完成")
  // - overallProgress: 整体进度百分比 (0-100)
  // - stageProgress: 阶段内进度百分比 (0-100，可能为 null)
  // - message: 进度消息
  
  console.log('当前阶段:', progressData.phaseDisplay);
  console.log('整体进度:', progressData.overallProgress + '%');
  
  // 更新页面进度条
  document.getElementById('progressBar').style.width = 
    progressData.overallProgress + '%';
}

// 调用解析函数
const result = health_parser(uint8Array, onProgress);
console.log('解析完成，共', result.workout_count, '个运动记录');
```

**完整示例：**

查看 `examples/frontend-usage.html` 获取完整的 HTML 示例，包含文件上传、进度显示、错误处理等功能。

详细文档请参考：`examples/frontend-usage.md`