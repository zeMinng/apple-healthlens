# 前端使用指南 - 进度回调功能

## 概述

`health_parser` 函数支持进度回调，可以实时获取解析进度并在页面上显示。

## 函数签名

```javascript
health_parser(bytes: Uint8Array, on_progress?: Function) => Result<JsValue, JsValue>
```

### 参数说明

- `bytes`: ZIP 文件的字节数据（Uint8Array）
- `on_progress`: **可选**的进度回调函数

### 进度回调函数

进度回调函数接收一个进度对象，包含以下字段：

```typescript
interface ProgressData {
  phase: string;              // 阶段名称: "prepare" | "unzip" | "parse_xml" | "complete"
  phaseDisplay: string;      // 阶段显示名称: "数据准备" | "解压文件" | "解析 XML" | "完成"
  overallProgress: number;   // 整体进度百分比 (0-100)
  stageProgress: number | null; // 阶段内进度百分比 (0-100)，可能为 null
  message: string;           // 进度消息
}
```

## 使用示例

### 基础用法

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
  console.log('当前阶段:', progressData.phaseDisplay);
  console.log('整体进度:', progressData.overallProgress + '%');
  console.log('阶段进度:', progressData.stageProgress);
  console.log('消息:', progressData.message);
  
  // 更新页面上的进度条
  document.getElementById('progressBar').style.width = 
    progressData.overallProgress + '%';
}

// 调用解析函数
try {
  const result = health_parser(uint8Array, onProgress);
  console.log('解析完成，共', result.workout_count, '个运动记录');
} catch (error) {
  console.error('解析失败:', error);
}
```

### 不使用进度回调

如果不需要进度反馈，可以省略第二个参数：

```javascript
const result = health_parser(uint8Array); // 不传进度回调
```

## 进度阶段说明

### 1. 数据准备阶段 (prepare)
- **进度范围**: 0% - 10%
- **说明**: 准备字节数据

### 2. 解压文件阶段 (unzip)
- **进度范围**: 10% - 30%
- **说明**: 扫描 ZIP 文件，查找 export.xml
- **小进度**: 显示文件扫描进度（10% - 90%）

### 3. 解析 XML 阶段 (parse_xml)
- **进度范围**: 30% - 100%
- **说明**: 解析 XML 数据，提取运动记录
- **小进度**: 显示已解析的运动记录数量和事件处理进度

### 4. 完成阶段 (complete)
- **进度**: 100%
- **说明**: 解析完成

## 完整示例

查看 `examples/frontend-usage.html` 获取完整的 HTML 示例，包含：

- ✅ 文件上传（点击和拖拽）
- ✅ 实时进度显示（进度条 + 文本）
- ✅ 阶段内进度显示
- ✅ 错误处理
- ✅ 结果展示

## 在 React/Vue 等框架中使用

### React 示例

```jsx
import { useState, useCallback } from 'react';
import init, { health_parser } from './path/to/health_parser.js';

function HealthParser() {
  const [progress, setProgress] = useState({
    phase: '',
    overallProgress: 0,
    message: ''
  });

  const handleFile = useCallback(async (file) => {
    await init();
    
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    const onProgress = (data) => {
      setProgress({
        phase: data.phaseDisplay,
        overallProgress: data.overallProgress,
        message: data.message
      });
    };
    
    try {
      const result = health_parser(uint8Array, onProgress);
      console.log('解析完成:', result);
    } catch (error) {
      console.error('解析失败:', error);
    }
  }, []);

  return (
    <div>
      <input 
        type="file" 
        accept=".zip" 
        onChange={(e) => handleFile(e.target.files[0])} 
      />
      <div>
        <p>{progress.phase}</p>
        <progress value={progress.overallProgress} max="100" />
        <p>{progress.message}</p>
      </div>
    </div>
  );
}
```

### Vue 示例

```vue
<template>
  <div>
    <input type="file" @change="handleFile" accept=".zip" />
    <div>
      <p>{{ progress.phase }}</p>
      <progress :value="progress.overallProgress" max="100" />
      <p>{{ progress.message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import init, { health_parser } from './path/to/health_parser.js';

const progress = ref({
  phase: '',
  overallProgress: 0,
  message: ''
});

async function handleFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  await init();
  
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  
  const onProgress = (data) => {
    progress.value = {
      phase: data.phaseDisplay,
      overallProgress: data.overallProgress,
      message: data.message
    };
  };
  
  try {
    const result = await health_parser(uint8Array, onProgress);
    console.log('解析完成:', result);
  } catch (error) {
    console.error('解析失败:', error);
  }
}
</script>
```

## 注意事项

1. **WASM 初始化**: 使用前必须先调用 `init()` 初始化 WASM 模块
2. **异步处理**: 文件读取和 WASM 调用都是异步的，需要使用 `async/await` 或 Promise
3. **错误处理**: 建议使用 try-catch 捕获可能的错误
4. **进度回调频率**: 进度回调可能会频繁调用，建议在回调中进行节流或防抖处理（如果需要）
5. **浏览器兼容性**: 需要支持 WebAssembly 的现代浏览器

