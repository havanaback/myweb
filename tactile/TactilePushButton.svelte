<script lang="ts">
  import { onMount } from 'svelte'
  import { mount, type TactilePushButtonInstance } from './motion-runtime'
  export let height: string | number | undefined = undefined
  export let reducedMotion: boolean | undefined = undefined
  export let label: string = 'dark'
  export let onPress: ((event: MouseEvent) => void) | undefined = undefined
  let el: HTMLDivElement
  let instance: TactilePushButtonInstance | undefined
  onMount(() => {
    instance = mount(el, {height,reducedMotion,label,onPress})
    return () => instance?.destroy()
  })
  $: instance?.update({height,reducedMotion,label,onPress})
</script>
<div bind:this={el}></div>
