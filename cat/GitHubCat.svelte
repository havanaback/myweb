<script lang="ts">
 import {onMount} from 'svelte'
 import {lifecycle} from './motion-runtime'
 import type {Options} from './GitHubCatEngine.js'
 export let options:Options={}
 let node:HTMLDivElement
 const api=lifecycle()
 onMount(()=>{api.mount(node,options);return api.destroy})
 $: api.update(options)
</script>
<div bind:this={node}></div>
