import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import { createVitePlugins } from './build/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: createVitePlugins(),
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // 样式变量导入配置
        // 
        // 【方案选择】
        // 
        // 方案 A：全局注入 SCSS 变量（当前方案）
        // 优点：简单易用，无需手动导入
        // 缺点：每个 SCSS 文件都会重新编译 variables，性能较差
        // 适用：小中型项目（< 50 个 SCSS 文件）
        // additionalData: `@use "@/styles/themes/_index.scss" as *;`,
        
        // 方案 B：显式导入（推荐，大项目）
        // 优点：性能最优，支持 Tree-shaking，适合大项目
        // 缺点：需要在使用的文件中显式导入
        // 适用：大型项目（> 50 个 SCSS 文件）
        // 说明：移除此配置，改为在需要的文件中使用 @use '@/styles/themes' as *;
        
        // 方案 C：混合方案（最优）
        // CSS 变量通过 theme.scss 全局注入（在 main.tsx 中引入一次）
        // SCSS 变量按需显式导入
        // 说明：不在此配置，优先使用 CSS 变量 var(--xxx)，需要计算时再导入 SCSS 变量
        
        // 【当前配置】：已移除 additionalData，使用方案 C（混合方案）
        // CSS 变量在 main.tsx 中通过 theme.scss 引入，SCSS 变量按需导入
      },
    },
  },
  server: {
    open: true,
    host: true,
  },
})
