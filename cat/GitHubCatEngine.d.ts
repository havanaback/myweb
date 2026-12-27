export interface Options {
 label?:string
 width?:number
 height?:number
 buttonHeight?:number
 iconSize?:number
 eyes?:boolean
 inverse?:boolean
 disabled?:boolean
 reducedMotion?:boolean
 onClick?:(event:MouseEvent)=>void
}
export interface Instance {update(options:Options):void;destroy():void}
declare global {var mountGitHubCat:(host:HTMLElement,options?:Options)=>Instance}
