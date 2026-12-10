
/**
 * 仅在 iOS 设备上动态加载并初始化 vConsole
 * @description 用于调试移动端页面
 */
const MOBILE_REGEX = /iPhone|iPad|iPod|Android/i

if (import.meta.env.DEV && MOBILE_REGEX.test(navigator.userAgent)) {
  import('vconsole').then(({ default: VConsole }) => {
    if (!(window as any).vConsole) {
      (window as any).vConsole = new VConsole()
    }
  })
}
