/** @jsxImportSource solid-js */
import {onMount,onCleanup,createEffect} from 'solid-js'
import {lifecycle} from './motion-runtime'
import type {Options} from './GitHubCatEngine.js'
export function GitHubCat(props:{options?:Options}){
 let node!:HTMLDivElement
 const api=lifecycle()
 onMount(()=>api.mount(node,props.options??{}))
 createEffect(()=>api.update({...props.options}))
 onCleanup(api.destroy)
 return <div ref={node}/>
}
