/** @jsxImportSource preact */
import { useEffect, useRef } from "preact/hooks"
import { mount, type RetroComputerCordOptions, type RetroComputerCordInstance } from "./motion-runtime"

export function RetroComputerCord({height,reducedMotion}: RetroComputerCordOptions = {}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<RetroComputerCordInstance | null>(null)
  useEffect(() => {
    const control = mount(host.current!)
    instance.current = control
    return () => { control.destroy(); instance.current = null }
  }, [])
  useEffect(() => { instance.current?.update({height,reducedMotion}) }, [height,reducedMotion])
  return <div ref={host} />
}

