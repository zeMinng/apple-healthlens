# apple-healthlens · Apple 健康透镜

Apple 健康数据（HealthKit 导出）分析：前端展示 + Rust/WASM 解析引擎，单仓库管理。

```
.
├─ app/                     # React 19 + Vite + TS 前端
│  └─ src/worker/
│     ├─ wasm/              # WASM 产物（health_parser.js / *_bg.wasm / *.d.ts），入库
│     └─ worker.ts          # 在 Web Worker 中调用 wasm 解析
├─ parser/                  # Rust 解析库（cdylib），编译为 wasm
│  ├─ src/                  # unzip / xml / workout 解析模块
│  └─ examples/             # 前端接入示例
├─ .github/workflows/ci.yml # wasm → app 两段式 CI
└─ Makefile                 # 统一命令入口
```

## 唯一数据流

```
parser (Rust) --wasm-pack--> app/src/worker/wasm --> worker.ts --> 页面
```

## 常用命令

```bash
make setup     # 装前端依赖（npm ci）
make dev       # 本地开发，默认使用仓库里已有的 wasm 产物，无需 Rust 环境
make build     # 生产构建
make lint      # ESLint

make wasm      # 改了 Rust 代码后重编 wasm（dev 模式）
make wasm-release
make watch     # 监听 Rust 改动自动重编
make test      # Rust 单测
```

## 关于 wasm 产物

- `app/src/worker/wasm/` **纳入版本库**，因此克隆后 `make dev` 可直接跑，不要求本机装 Rust。
- 改动 `parser/` 后必须执行 `make wasm`（或 `make watch`），产物会覆盖到同一目录。
- CI 中的 `wasm` job 会重新编译并覆盖该目录，前端构建始终使用 CI 刚编出的产物，避免前后端产物不同步。

## 环境依赖

| 用途 | 依赖 |
| --- | --- |
| 前端开发/构建 | Node 22+、npm |
| 编译 wasm | Rust stable、`wasm32-unknown-unknown` target、`wasm-pack`、`cargo-watch`（可选） |
