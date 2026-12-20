export interface RetroComputerCordOptions {
  /** Minimum scene height, in px or a CSS length. Defaults to 100svh. */
  height?: number | string
  reducedMotion?: boolean
}
export interface RetroComputerCordInstance {
  update(options: RetroComputerCordOptions): void
  destroy(): void
}
declare global {
  interface Window {
    mountRetroComputerCord(host: HTMLElement, options?: RetroComputerCordOptions): RetroComputerCordInstance
  }
}
