import './TactilePushButton.css'
import './TactilePushButtonEngine.js'
import type { TactilePushButtonOptions, TactilePushButtonInstance } from './TactilePushButtonEngine.js'
export type { TactilePushButtonOptions, TactilePushButtonInstance }
export function mount(host: HTMLElement, options: TactilePushButtonOptions = {}): TactilePushButtonInstance {
  return window.mountTactilePushButton(host, options)
}
