import './RetroComputerCordEngine.js'
import type { RetroComputerCordOptions, RetroComputerCordInstance } from './RetroComputerCordEngine.js'
export type { RetroComputerCordOptions, RetroComputerCordInstance }
export function mount(host: HTMLElement, options: RetroComputerCordOptions = {}): RetroComputerCordInstance {
  return window.mountRetroComputerCord(host, options)
}
