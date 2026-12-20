# RetroComputerCord

直接打开本目录的 index.html 即可独立运行。个人主页使用同一份 RetroComputerCordEngine.js 与 start.js，无须安装依赖。样式、头像、签名、缩图和图标都在引擎内。两张项目图为示意图。三个作品按钮只显示提示，邮件按钮请求浏览器写入邮箱地址。浏览器禁止剪贴板访问时显示 Copy unavailable。

## 原生网页

将 RetroComputerCordEngine.js 复制到网页旁，在挂载容器之后加入以下代码。

```html
<div id="desk"></div>
<script src="./RetroComputerCordEngine.js"></script>
<script>
  const desk = window.mountRetroComputerCord(document.querySelector('#desk'), {height: 720})
  desk.update({reducedMotion: true})
  // 不再使用时调用 desk.destroy()
</script>
```

height 设定最小高度，可用数字像素或 CSS 长度。内容较长时容器会自然撑开。省略 reducedMotion 或传 undefined 跟随系统，true 关闭运动，false 开启动画。每个实例独立管理指针、计时器与观察器。

## 框架入口

在现有框架工程内保留 RetroComputerCordEngine.js、同名 .d.ts、motion-runtime.ts 和所需入口。入口只依赖相应框架本身。以下安装命令仅用于没有对应框架的独立开发环境。

- React 使用 RetroComputerCord.tsx，依赖 npm install react react-dom，JSX 模式 react-jsx。
- Vue 3 使用 RetroComputerCord.vue，依赖 npm install vue，模板中写 <RetroComputerCord />。
- Svelte 使用 RetroComputerCord.svelte，依赖 npm install svelte，在组件中写 <RetroComputerCord />。
- Solid 使用 RetroComputerCord.solid.tsx，依赖 npm install solid-js，导入具名 RetroComputerCord。
- Preact 使用 RetroComputerCord.preact.tsx，依赖 npm install preact，导入具名 RetroComputerCord。

```tsx
import { RetroComputerCord } from "./RetroComputerCord"

export default function App() {
  return <RetroComputerCord />
}
```

在对应的项目里由原有构建器启动。原生入口与上述框架入口二选一，同一容器只挂载一次。
