# TactilePushButton

直接打开 index.html 可运行纯 HTML 和 CSS 样例。个人主页在 index.html 内使用同样的原生按钮和样式，另由 theme.js 处理切换与本地偏好。按钮不需要图片、图标库、第三方动画或联网。

## 独立网页

复制本目录的 CSS 和 JS 至同一文件夹，在页面中加入以下代码。

```html
<link rel="stylesheet" href="./TactilePushButton.css">
<div id="demo"></div>
<script src="./TactilePushButtonEngine.js"></script>
<script>
  const button = window.mountTactilePushButton(document.querySelector('#demo'), {
    height: 540,
    onPress() {
      const dark = button.button.textContent === 'dark'
      button.update({label: dark ? 'light' : 'dark'})
      document.querySelector('#demo').style.setProperty('--tactile-bg', dark ? '#16181c' : '#e1e1e1')
    }
  })
  // 移除时执行 button.destroy()
</script>
```

height 为容器最小高度，可传像素数或 CSS 长度。reducedMotion 为 true 时禁用过渡，始终尊重系统减动效偏好。label 默认为 dark。onPress 收到原生点击事件。可用 --press-size、--press-width、--press-padding、--press-focus 调整外观。

## 框架工程

复制本目录至现有工程，使用支持 CSS 导入的构建器。只需所选框架的运行时，组件本身无需额外依赖。下面是各自独立工程中使用的包名和入口，不必一次安装全部框架。

- React 使用 npm install react react-dom，导入 TactilePushButton.tsx。
- Vue 3 使用 npm install vue，从 TactilePushButton.vue 默认导入。
- Svelte 使用 npm install svelte，从 TactilePushButton.svelte 默认导入。
- Solid 使用 npm install solid-js，从 TactilePushButton.solid.tsx 具名导入。
- Preact 使用 npm install preact，从 TactilePushButton.preact.tsx 具名导入。

React 示例

```tsx
import { TactilePushButton } from "./TactilePushButton"

export default function App() {
  return <TactilePushButton />
}
```
