# apple-healthlens · app

前端应用（React 19 + TypeScript + Vite），负责上传 HealthKit 导出包、在 Web Worker 中调用 WASM 解析，并做可视化。

完整说明见仓库根目录 [README](../README.md)。

```bash
npm ci
npm run dev     # 需 app/src/worker/wasm 下已有 wasm 产物（已入库）
```

解析引擎在 `../parser`，改 Rust 代码后在根目录执行 `make wasm` 重新生成产物。
