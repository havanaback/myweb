import './GitHubCatEngine.js'
import type {Options,Instance} from './GitHubCatEngine.js'
export function lifecycle(){
 let instance:Instance|undefined
 return {
  mount(node:HTMLElement,options:Options){instance?.destroy();instance=globalThis.mountGitHubCat(node,options)},
  update(options:Options){instance?.update(options)},
  destroy(){instance?.destroy();instance=undefined}
 }
}
