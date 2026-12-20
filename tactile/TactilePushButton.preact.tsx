/** @jsxImportSource preact */
import { useEffect, useRef } from "preact/hooks"
import { mount, type TactilePushButtonOptions, type TactilePushButtonInstance } from "./motion-runtime"

export function TactilePushButton({height,reducedMotion,label,onPress}: TactilePushButtonOptions = {}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<TactilePushButtonInstance | null>(null)
  useEffect(() => {
    const control = mount(host.current!)
    instance.current = control
    return () => { control.destroy(); instance.current = null }
  }, [])
  useEffect(() => { instance.current?.update({height,reducedMotion,label,onPress}) }, [height,reducedMotion,label,onPress])
  return <div ref={host} />
}
