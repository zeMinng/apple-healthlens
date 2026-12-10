# 样式系统架构说明

## 📊 当前配置分析

### ✅ 优点
1. **统一管理**：所有主题变量集中在 `variables.scss`
2. **自动注入**：通过 vite `additionalData` 自动注入变量
3. **简单易用**：无需手动导入，直接使用变量

### ⚠️ 问题和风险

#### 1. **性能问题**
```scss
// vite.config.ts 中：
additionalData: `@use "@/styles/themes/variables.scss" as *;`
```
- **问题**：每个 SCSS 文件都会重新编译 `variables.scss`
- **影响**：大项目（50+ SCSS 文件）会导致编译变慢
- **示例**：如果有 100 个 SCSS 文件，variables.scss 会被编译 100 次

#### 2. **工程化问题**
- ❌ 使用全局注入，污染命名空间
- ❌ 无法按需导入，所有文件都包含所有变量
- ❌ 不利于 Tree-shaking
- ❌ 缺少模块化设计

#### 3. **大项目适应性问题**
- ❌ 编译时间长（每个文件都重复编译变量）
- ❌ 热更新慢（修改变量会影响所有文件）
- ❌ 不利于代码分割

## 🚀 推荐方案

### 方案 A：保留全局注入（小中型项目）
**适用场景**：项目规模 < 50 个 SCSS 文件

**优点**：
- 简单易用，无需手动导入
- 适合快速开发

**缺点**：
- 性能较差（大项目）
- 无法 Tree-shaking

**配置**：
```typescript
// vite.config.ts
css: {
  preprocessorOptions: {
    scss: {
      additionalData: `@use "@/styles/themes/_index.scss" as *;`,
    },
  },
}
```

### 方案 B：显式导入（推荐，大项目）
**适用场景**：项目规模 > 50 个 SCSS 文件，或追求性能

**优点**：
- ✅ 性能最优（变量只编译一次）
- ✅ 支持 Tree-shaking
- ✅ 清晰的依赖关系
- ✅ 适合大项目

**缺点**：
- 需要在每个文件中显式导入

**配置**：
```typescript
// vite.config.ts - 移除 additionalData
css: {
  preprocessorOptions: {
    scss: {
      // 移除 additionalData
    },
  },
}
```

**使用方式**：
```scss
// 在需要的 SCSS 文件中
@use '@/styles/themes' as *;

.my-component {
  color: $color-primary;
}
```

### 方案 C：混合方案（最优，大项目）
**适用场景**：大项目，需要平衡性能和便利性

**思路**：
- CSS 变量通过 `theme.scss` 全局注入（只注入一次）
- SCSS 变量按需显式导入

**配置**：
```typescript
// vite.config.ts - 不注入 SCSS 变量
css: {
  preprocessorOptions: {
    scss: {
      // 不注入 SCSS 变量，只通过 theme.scss 注入 CSS 变量
    },
  },
}
```

**使用方式**：
```scss
// 大多数情况下使用 CSS 变量（自动可用）
.my-component {
  color: var(--color-primary);
  background: var(--bg-primary);
}

// 只在需要 SCSS 计算时导入变量
@use '@/styles/themes' as *;
.my-component {
  // 使用 SCSS 变量进行计算
  border: 1px solid darken($color-primary, 10%);
}
```

## 📁 推荐的文件结构

```
src/styles/
├── README.md              # 本文档
├── index.scss             # 样式库统一入口
├── themes/
│   ├── _index.scss        # 主题模块入口（@forward）
│   ├── variables.scss     # SCSS 变量定义
│   └── theme.scss          # CSS 变量定义（全局注入）
└── utils/
    └── _functions.scss    # SCSS 工具函数
```

## 🎯 最佳实践建议

### 1. **CSS 变量 vs SCSS 变量**
- **CSS 变量**：用于运行时主题切换 ✅
- **SCSS 变量**：用于编译时计算 ✅

### 2. **导入顺序**
```typescript
// main.tsx
import './styles/themes/theme.scss'  // 1. 定义 CSS 变量
import './index.css'                  // 2. 全局样式和 Tailwind
```

### 3. **组件样式**
- 优先使用 CSS 变量（无需导入）
- 需要计算时使用 SCSS 变量（显式导入）

## 📈 性能对比

| 方案 | 编译时间 | 热更新速度 | 适用规模 | Tree-shaking |
|------|---------|-----------|---------|--------------|
| 方案 A（全局注入） | 慢 | 慢 | < 50 文件 | ❌ |
| 方案 B（显式导入） | 快 | 快 | > 50 文件 | ✅ |
| 方案 C（混合） | 最快 | 最快 | 任意规模 | ✅ |

## 🔧 迁移指南

### 从方案 A 迁移到方案 C

1. **移除 vite.config.ts 中的 additionalData**
2. **在 main.tsx 中确保 theme.scss 被引入**
3. **组件样式优先使用 CSS 变量**：
   ```scss
   // 从这样：
   .component {
     color: $color-primary;  // SCSS 变量
   }
   
   // 改为：
   .component {
     color: var(--color-primary);  // CSS 变量
   }
   ```
4. **只在需要 SCSS 计算时导入**：
   ```scss
   @use '@/styles/themes' as *;
   
   .component {
     border: 1px solid darken($color-primary, 10%);
   }
   ```

