export interface TactilePushButtonOptions {
  height?: number | string
  reducedMotion?: boolean
  label?: string
  onPress?: (event: MouseEvent) => void
}
export interface TactilePushButtonInstance {
  button: HTMLButtonElement
  update(options: TactilePushButtonOptions): void
  destroy(): void
}
declare global {
  interface Window {
    mountTactilePushButton(host: HTMLElement, options?: TactilePushButtonOptions): TactilePushButtonInstance
  }
}
