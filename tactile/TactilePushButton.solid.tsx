/** @jsxImportSource solid-js */
import { createEffect, onCleanup } from 'solid-js'
import { mount, type TactilePushButtonOptions, type TactilePushButtonInstance } from './motion-runtime'
export function TactilePushButton(props: TactilePushButtonOptions) {
  let host!: HTMLDivElement
  let instance: TactilePushButtonInstance | undefined
  createEffect(() => {
    const options = {height: props.height, reducedMotion: props.reducedMotion, label: props.label, onPress: props.onPress}
    if (instance) instance.update(options)
    else instance = mount(host, options)
  })
  onCleanup(() => instance?.destroy())
  return <div ref={host} />
}
