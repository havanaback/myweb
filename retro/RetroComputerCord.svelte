<script lang="ts">
  import { onMount } from 'svelte'
  import { mount, type RetroComputerCordInstance } from './motion-runtime'
  export let height: string | number | undefined = undefined
  export let reducedMotion: boolean | undefined = undefined
  let el: HTMLDivElement
  let instance: RetroComputerCordInstance | undefined
  onMount(() => {
    instance = mount(el, {height,reducedMotion})
    return () => instance?.destroy()
  })
  $: instance?.update({height,reducedMotion})
</script>
<div bind:this={el}></div>
