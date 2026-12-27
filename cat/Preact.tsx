/** @jsxImportSource preact */
import {useRef,useEffect} from 'preact/hooks'
import {lifecycle} from './motion-runtime'
import type {Options} from './GitHubCatEngine.js'
export function GitHubCat({options={}}:{options?:Options}={}){
 const node=useRef<HTMLDivElement>(null)
 const api=useRef(lifecycle())
 useEffect(()=>{const a=api.current;a.mount(node.current!,options);return ()=>a.destroy()},[])
 useEffect(()=>api.current.update(options),[options])
 return <div ref={node}/>
}
