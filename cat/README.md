# GitHubCat

直接打开 index.html 可运行原生示例。无需登录。点击复制需要浏览器允许剪贴板访问。

在已有 React 19 TypeScript 项目里复制本目录，安装 React 运行库。

```sh
npm install react@19 react-dom@19
npm run dev
```

App.tsx 与 GitHubCat.tsx 同级时使用

```tsx
import { GitHubCat } from "./GitHubCat"
export default function App() {
  return <GitHubCat />
}
```

React、Preact、Solid、Vue、Svelte 分别导入 GitHubCat.tsx、Preact.tsx、Solid.tsx、GitHubCat.vue、GitHubCat.svelte，使用对应框架已有的编译环境，只复制相应入口和共用的 motion-runtime.ts、GitHubCatEngine.js、GitHubCatEngine.d.ts。各入口接收 options 对象，类型见 Options。原生页面通过 script 加载 GitHubCatEngine.js 后调用

```js
const api = mountGitHubCat(document.querySelector('#demo'), {
 label:'GitHub', width:186, height:180, buttonHeight:48, iconSize:18,
 eyes:true, inverse:false, disabled:false, onClick:()=>console.log('clicked')
})
api.update({reducedMotion:true})
// 容器移除前调用 api.destroy()
```

height 控制场景高度，buttonHeight 控制按钮高度。省略 reducedMotion 时跟随系统。
