/** @jsxImportSource solid-js */
import { createEffect, onCleanup } from 'solid-js'
import { mount, type RetroComputerCordOptions, type RetroComputerCordInstance } from './motion-runtime'
export function RetroComputerCord(props: RetroComputerCordOptions) {
  let host!: HTMLDivElement
  let instance: RetroComputerCordInstance | undefined
  createEffect(() => {
    const options = {height: props.height, reducedMotion: props.reducedMotion}
    if (instance) instance.update(options)
    else instance = mount(host, options)
  })
  onCleanup(() => instance?.destroy())
  return <div ref={host} />
}
