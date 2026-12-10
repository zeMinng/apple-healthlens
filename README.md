<div align="center">

# 🍎 apple-healthlens

**Apple 健康透镜** —— 把 HealthKit 导出数据变成能点、能筛、能对比的训练分析看板

Rust/WASM 解析引擎 · React 19 前端 · 数据全程不出本机 🦀⚛️

[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)](./app)
[![Rust → WASM](https://img.shields.io/badge/Rust-WASM-dea584?style=flat-square&logo=rust&logoColor=white)](./parser)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white)](./app)
[![CI](https://img.shields.io/github/actions/workflow/status/zeMinng/apple-healthlens/ci.yml?style=flat-square&label=CI)](https://github.com/zeMinng/apple-healthlens/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/zeMinng/apple-healthlens?style=flat-square&color=6366f1)](https://github.com/zeMinng/apple-healthlens/stargazers)

<p align="center">
  🌐 <b>简体中文</b> | <a href="./README.en.md">English</a>
</p>

</div>

## ✨ 为什么是 HealthLens？

健康 App 导出的 zip 动辄几十上百 MB，交给后端解析既慢又多一层隐私顾虑。HealthLens 把解压和 XML 解析整个搬进浏览器：Rust 编译成 WASM，在 Web Worker 里流式读取 `export.xml`，**原始数据一个字节都不出本机**，界面全程保持可交互。

> [!NOTE]
> 🚧 **早期开发中**：主链路「上传 → 解析 → 训练分析」已跑通，睡眠数据与心率数据模块仍在开发。

## ✨ 特性亮点

| 模块 | 核心能力 |
| :--- | :--- |
| 🦀 **Rust + WASM 解析引擎** | 浏览器内解压 zip、流式解析 `export.xml`，无需任何后端服务 |
| ⚡ **流式解析与分阶段进度** | 数据准备 / 解压 / 解析 XML / 完成四阶段进度上报，大文件不假死 |
| 🧵 **Web Worker 架构** | 解析全程在 Worker 内完成，主线程只负责渲染，解析期间 UI 不卡顿 |
| 📅 **训练全景看板** | 训练次数、训练日历热力图、最近活动时间线、逐条明细表 |
| 🫀 **效率与负荷分析** | 配速换算、心率均值/极值、单位距离消耗、每日有氧效率（EF）趋势与等级评估 |
| 📦 **开箱即跑** | WASM 产物随仓库入库，克隆即可运行，不必先装 Rust 工具链 |
| 💾 **本地持久化** | zustand 持久化到 localStorage，刷新或重开无需重新上传，支持一键清除缓存 |

## 🧭 数据流

```
health.zip
   └─▶ Web Worker ──▶ Rust (WASM) ──▶ ParseResult ──▶ zustand(localStorage) ──▶ 页面
                      解压 + 流式解析 XML        { workout_count, workouts[] }
```

`parser` 是唯一的数据来源，前端不做二次解析：

- `parser (Rust) --wasm-pack--> app/src/worker/wasm --> worker.ts --> 页面`
- WASM 入口：`health_parser(bytes, on_progress)`，返回 `{ workout_count, workouts }`
- 单条训练记录包含：运动类型、时长、来源设备、起止时间、距离、消耗、心率（均/最小/最大）、配速（均/最小/最大）

## ⚡ 快速开始

### 环境要求

| 用途 | 依赖 |
| :--- | :--- |
| 前端开发 / 构建 | Node.js 22+、npm |
| 重新编译 WASM（可选） | Rust stable、`wasm32-unknown-unknown` target、`wasm-pack`、`cargo-watch` |

> [!TIP]
> 只想看看效果的话，**不需要安装 Rust** —— 仓库里已经带了编译好的 WASM 产物。

### 三步跑起来

```bash
git clone git@github.com:zeMinng/apple-healthlens.git
cd apple-healthlens
make setup   # 安装前端依赖
make dev     # 启动开发服务器
```

打开终端提示的地址（默认 `http://localhost:5173`）即可。

### 上手流程

1. iPhone「健康」App → 右上角头像 → 导出所有健康数据，得到 `导出.zip`
2. 首页上传该 zip，等待进度跑完（数据准备 → 解压 → 解析 XML）
3. 进入「健康数据分析」，先看训练日历，再点进训练详情看效率与负荷

## 🛠 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `make setup` | 安装前端依赖（首次或 lock 变更后） |
| `make dev` | 启动开发服务器（使用仓库内已有 WASM 产物） |
| `make build` | 生产构建前端 |
| `make lint` | 前端 ESLint |
| `make wasm` | 重新编译 WASM（dev 模式，改了 `parser/` 后执行） |
| `make wasm-release` | 重新编译 WASM（release 优化） |
| `make watch` | 监听 Rust 改动自动重编（需 cargo-watch） |
| `make test` | 运行 Rust 单测 |
| `make clean` | 清理 `app/dist` 与 `parser/target` |

## 🏗 项目结构

```
.
├─ app/                       # React 19 + Vite + TS 前端
│  ├─ src/pages/              # 上传、数据分析、训练详情
│  ├─ src/worker/             # Web Worker 封装
│  │  ├─ wasm/                # WASM 产物（入版本库）
│  │  └─ worker.ts            # 在 Worker 中调用 WASM 并回传进度
│  ├─ src/store/              # zustand 状态与持久化
│  └─ src/hooks/              # 配速、EF 等计算逻辑
├─ parser/                    # Rust 解析库（cdylib → wasm）
│  ├─ src/unzip/              # 从 zip 中取出导出 XML
│  ├─ src/xml/                # 流式 XML 解析与训练数据建模
│  └─ examples/               # 前端接入示例
├─ .github/workflows/ci.yml   # WASM → 前端 → 部署 三段式 CI
└─ Makefile                   # 统一命令入口
```

## 🔧 关于 WASM 产物

- `app/src/worker/wasm/` **纳入版本库**，因此克隆后 `make dev` 直接可跑，不要求本机装 Rust。
- 改动 `parser/` 后必须执行 `make wasm`（或 `make watch`），产物会覆盖到同一目录。
- CI 的 `wasm` job 会重新编译并覆盖该目录，前端构建始终使用当次新编的产物，避免前后端产物不同步。

## 🚀 部署

CI 在 `main` 分支 push 后依次执行：编译 WASM → 前端 lint/类型检查/构建 → 推送 Netlify 生产环境。需要在仓库配置两个 secret：

| Secret | 用途 |
| :--- | :--- |
| `NETLIFY_AUTH_TOKEN` | Netlify 访问令牌 |
| `NETLIFY_SITE_ID` | 目标站点 ID |

## 🗺 路线图

- [x] 训练数据解析与全景看板
- [x] 效率与训练负荷（EF）分析
- [ ] 睡眠数据模块
- [ ] 心率数据模块
- [ ] 体重 / 体能指标趋势
- [ ] 分析结果导出

## 🤝 贡献

想法与 PR 都欢迎 —— 不妨先<a href="https://github.com/zeMinng/apple-healthlens/issues">提个 issue</a>聊聊。

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m '添加一些 AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 🔒 隐私

所有解析都在你的浏览器中完成，zip 与解析结果均不经过任何服务器；解析结果只存在本机 localStorage，可随时在分析页一键清除。

##

<div align="center">
  <p>
    🦀 <b>Rust</b> + ⚛️ <b>React</b> 驱动 · Crafted with ❤️ by <a href="https://github.com/zeMinng">zeMinng</a>
  </p>
</div>