/* Liquid Glass by Bilal Abdullah Gürşen via LeiBox 021b400. Adapted for this site. See THEME-LICENSE.txt. */
(()=>{var gn=Object.defineProperty;var bn=(t,e,n)=>e in t?gn(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var ne=(t,e,n)=>bn(t,typeof e!="symbol"?e+"":e,n);var je=t=>!!t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t)&&!/\/\s*0\)$/.test(t);function Re(t,e){let n=[],a=0,r=0;for(let o=0;o<t.length;o++){let u=t[o];u==="("?a++:u===")"?a--:u===e&&a===0&&(n.push(t.slice(r,o)),r=o+1)}return n.push(t.slice(r)),n.map(o=>o.trim()).filter(Boolean)}var Ze=(t,e)=>t.endsWith("%")?e*parseFloat(t)/100:parseFloat(t)||0;function De(t,e){if(!t)return e/2;let n=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(t);return n?e*Number(n[1])/100+(n[2]==="-"?-1:1)*Number(n[3]):/^-?[\d.]/.test(t)?Ze(t,e):t==="left"||t==="top"?0:t==="right"||t==="bottom"?e:e/2}function bt(t,e,n){let[a,r,o,u]=Re(t," ");return u?[a==="right"?e-De(r,e):De(r,e),o==="bottom"?n-De(u,n):De(u,n)]:((a==="top"||a==="bottom"||r==="left"||r==="right")&&([a,r]=[r,a]),[De(a,e),De(r,n)])}var kt=new WeakMap;function _e(t,e=""){let n=kt.get(t);if(n&&n.key===e)return n.ok;let a=!1;try{let r=document.createElement("canvas");r.width=r.height=1;let o=r.getContext("2d",{willReadFrequently:!0});o&&(o.drawImage(t,0,0,1,1),o.getImageData(0,0,1,1),a=!0)}catch{}return kt.set(t,{key:e,ok:a}),a}var pt=new WeakMap;function vt(t,e){if(t.complete)return t.naturalWidth>0;if(!e)return!1;let n=pt.get(t);if(!n){let a=n=new Set;pt.set(t,a),t.addEventListener("load",()=>{pt.delete(t),a.forEach(r=>r())},{once:!0})}return n.add(e),!1}var vn=t=>{try{let e=new URL(t,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},rt=new Map;function It(t){let e=rt.get(t);return e||(rt.size>200&&rt.clear(),e=new Image,vn(t)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=t,rt.set(t,e)),e}function Ft(t,e,n,a,r,o,u){let l=u.objectFit,i=r.w,s=r.h;if(l!=="fill"){let b=Math.min(r.w/n,r.h/a),w=l==="cover"?Math.max(r.w/n,r.h/a):l==="none"?1:l==="scale-down"?Math.min(1,b):b;i=n*w,s=a*w}let[f,c]=bt(u.objectPosition,r.w-i,r.h-s),d=o>0||i>r.w+.5||s>r.h+.5;d&&(t.save(),t.beginPath(),t.roundRect(r.x,r.y,r.w,r.h,o),t.clip()),t.drawImage(e,r.x+f,r.y+c,i,s),d&&t.restore()}var Lt=new WeakMap,Dt=!1;function wn(t,e,n,a,r,o){if(Dt)return;let u=`${n}|${o}|${Math.round(a.w)}x${Math.round(a.h)}`,l=Lt.get(e);if(!l||l.key!==u){let i=e.cloneNode(!0),s=[e,...e.querySelectorAll("*")],f=[i,...i.querySelectorAll("*")];s.forEach((d,b)=>{let w=getComputedStyle(d),R=f[b];R.removeAttribute("class"),R.style.fill=w.fill,R.style.stroke=w.stroke,R.style.animation="none"}),i.setAttribute("xmlns","http://www.w3.org/2000/svg"),i.setAttribute("width",String(a.w)),i.setAttribute("height",String(a.h)),i.style.color=n;let c=new Image;c.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(i))}`,l={key:u,image:c},Lt.set(e,l)}vt(l.image,r)&&(_e(l.image)?t.drawImage(l.image,a.x,a.y,a.w,a.h):Dt=!0)}function Bt(t,e){let n=[];for(let a of t){let r=Re(a," "),o=[];for(;r.length&&/^-?[\d.]+(%|px)$/.test(r[r.length-1]);)o.unshift(r.pop());if(!r.length)continue;let u=r.join(" ").replace(/currentcolor/gi,e);o.length||n.push({color:u,at:null,px:!1});for(let l of o)n.push({color:u,at:parseFloat(l),px:l.endsWith("px")})}return n.length>1?n:null}function xn(t,e){let n=/^url\((['"]?)(.*)\1\)$/.exec(t);if(n)return{kind:"url",src:n[2]};let a=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(t);if(!a)return null;let r=!!a[1],o=Re(a[3],","),u=o[0]??"",l=u.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),i=l===""&&u!=="";if(a[2]==="linear"){let w=Math.PI,R="",T=i;if(/^to\s/.test(l)){let p=/top/.test(l)?"t":/bottom/.test(l)?"b":"",m=/left/.test(l)?"l":/right/.test(l)?"r":"";p&&m?R=p+m:w={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[p||m]??Math.PI,T=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(l)){let p=parseFloat(l);w=l.endsWith("turn")?p*Math.PI*2:l.endsWith("grad")?p*Math.PI/200:l.endsWith("rad")?p:p*Math.PI/180,T=!0}let x=Bt(T?o.slice(1):o,e);return x&&{kind:"linear",repeating:r,stops:x,angle:w,corner:R}}let s=i||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(l),[f="",c="center"]=s?l.split(/\s*\bat\s+/):[],d=f.match(/-?[\d.]+(px|%)/g)??[],b=Bt(s?o.slice(1):o,e);return b&&{kind:"radial",repeating:r,stops:b,circle:/circle/.test(f)||d.length===1,extent:/(closest|farthest)-(side|corner)/.exec(f)?.[0]??"farthest-corner",size:d,at:c}}var at=new Map;function yn(t){let e=t.backgroundImage,n=/currentcolor/i.test(e)?`${e}|${t.color}`:e,a=at.get(n);return a||(at.size>300&&at.clear(),a=Re(e,",").map(r=>xn(r,t.color)),at.set(n,a)),a}function _t(t){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(t);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let n=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(t);return n?`${n[1]} / 0)`:t}function Wt(t,e,n,a=1){let r=t.map(f=>f.at===null?null:f.px?f.at/Math.max(e,1e-6):f.at/100);r[0]===null&&(r[0]=0),r[r.length-1]===null&&(r[r.length-1]=1);for(let f=1;f<r.length;f++){if(r[f]===null){let c=f;for(;r[c]===null;)c++;let d=r[f-1],b=Math.max(r[c],d);for(let w=f;w<c;w++)r[w]=d+(b-d)*(w-f+1)/(c-f+1)}r[f]=Math.max(r[f],r[f-1])}let o=[];t.forEach((f,c)=>{let d=r[c],b=t[c-1],w=t[c+1],R=!je(f.color),T=R&&!!b&&je(b.color),x=R&&!!w&&je(w.color);T&&o.push([d,_t(b.color)]),x&&o.push([d,_t(w.color)]),!T&&!x&&o.push([d,f.color])});let u=o[0][0],l=o[o.length-1][0],i=l-u;if(n&&i>1e-4){let f=Math.floor(-u/i),c=Math.ceil((a-u)/i)-f;if(c>200)return null;let d=o;o=[];for(let b=f;b<f+c;b++)for(let[w,R]of d)o.push([w+b*i,R]);u+=f*i,l=u+c*i}let s=Math.max(l-u,.02/Math.max(e,1e-6));return{from:u,to:u+s,stops:o.map(([f,c])=>[Math.min(1,Math.max(0,(f-u)/s)),c])}}function Rn(t,e,n,a){if(e.kind==="linear"){let w=e.angle;if(e.corner){let A=Math.atan2(a,n);w={tr:A,br:Math.PI-A,bl:Math.PI+A,tl:-A}[e.corner]??A}let R=Math.sin(w),T=Math.cos(w),x=Math.abs(n*R)+Math.abs(a*T),p=Wt(e.stops,x,e.repeating);if(!p)return;let m=A=>n/2+R*x*(A-.5),g=A=>a/2-T*x*(A-.5),h=t.createLinearGradient(m(p.from),g(p.from),m(p.to),g(p.to));for(let[A,P]of p.stops)h.addColorStop(A,P);t.fillStyle=h,t.fillRect(0,0,n,a);return}let[r,o]=bt(e.at,n,a),u=[Math.abs(r),Math.abs(n-r)],l=[Math.abs(o),Math.abs(a-o)],i=e.extent.startsWith("closest")?Math.min:Math.max,s=i(...u),f=i(...l);if(e.size.length?(s=Ze(e.size[0],n),f=e.size[1]?Ze(e.size[1],a):s):e.circle?s=f=e.extent.endsWith("corner")?Math.hypot(s,f):i(s,f):e.extent.endsWith("corner")&&(s*=Math.SQRT2,f*=Math.SQRT2),s<.01||f<.01)return;let c=Wt(e.stops,s,e.repeating,Math.hypot(Math.max(...u)/s,Math.max(...l)/f));if(!c)return;let d=Math.max(0,s*c.from),b=t.createRadialGradient(0,0,d,0,0,Math.max(s*c.to,d+.001));for(let[w,R]of c.stops)b.addColorStop(w,R);t.save(),t.translate(r,o),t.scale(1,f/s),t.fillStyle=b,t.fillRect(-r,-o*s/f,n,a*s/f),t.restore()}function Sn(t,e,n,a,r){let o=yn(e),u=Re(e.backgroundSize,","),l=Re(e.backgroundPosition,","),i=Re(e.backgroundRepeat,",");for(let s=o.length-1;s>=0;s--){let f=o[s];if(!f)continue;let c=null,d=n.w,b=n.h;if(f.kind==="url"){if(c=It(f.src),!vt(c,r)||!_e(c))continue;d=c.naturalWidth,b=c.naturalHeight}let w=u[s%u.length]??"auto";if(w==="cover"||w==="contain"){let S=(w==="cover"?Math.max:Math.min)(n.w/d,n.h/b);d*=S,b*=S}else{let[S="auto",B="auto"]=Re(w," "),Y=d/b;S!=="auto"&&(d=Ze(S,n.w)),B!=="auto"&&(b=Ze(B,n.h)),c&&S!=="auto"&&B==="auto"&&(b=d/Y),c&&S==="auto"&&B!=="auto"&&(d=b*Y)}if(!(d>=.5&&b>=.5))continue;let[R,T]=bt(l[s%l.length]??"0% 0%",n.w-d,n.h-b),x=i[s%i.length]??"repeat",[p,m=p]=x.split(" "),g=x!=="repeat-y"&&p!=="no-repeat",h=x!=="repeat-x"&&m!=="no-repeat",A=n.x+R,P=n.y+T,C=g?Math.floor((a.x-A)/d):0,_=g?Math.floor((a.x+a.w-A-.01)/d):0,H=h?Math.floor((a.y-P)/b):0,V=h?Math.floor((a.y+a.h-P-.01)/b):0;if(!((_-C+1)*(V-H+1)>400))try{for(let S=H;S<=V;S++)for(let B=C;B<=_;B++)t.save(),t.translate(A+B*d,P+S*b),c?t.drawImage(c,0,0,d,b):Rn(t,f,d,b),t.restore()}catch{t.restore()}}}function En(t,e,n,a,r,o,u,l){let i=e.textContent??"",s=i.replace(/\s+/g," ").trim();if(!s)return;l.selectNodeContents(e);let f=[...l.getClientRects()].filter(m=>m.width>.5);if(!f.some(u))return;let c=n.textTransform;c==="uppercase"?s=s.toLocaleUpperCase(o):c==="lowercase"?s=s.toLocaleLowerCase(o):c==="capitalize"&&(s=s.replace(/(^|\s)(\S)/g,(m,g,h)=>g+h.toUpperCase()));let d=n.direction==="rtl";t.font=`${n.fontStyle} ${n.fontWeight} ${n.fontSize} ${n.fontFamily}`,"letterSpacing"in t&&(t.letterSpacing=n.letterSpacing==="normal"?"0px":n.letterSpacing),t.direction=d?"rtl":"ltr",t.textAlign="left",t.fillStyle=n.color,t.textBaseline="alphabetic";let b=t.measureText("Hg\u0130\u015F"),w=b.fontBoundingBoxAscent,R=b.fontBoundingBoxDescent,T=t.measureText(" ").width,x=s.split(" "),p=0;f.forEach((m,g)=>{let h="";if(g===f.length-1)h=x.slice(p).join(" ");else for(;p<x.length;){let C=h?`${h} ${x[p]}`:x[p];if(h&&t.measureText(C).width>m.width+1)break;h=C,p++}if(!h||!u(m))return;let A=g===0&&!d&&/^\s/.test(i)&&m.width-t.measureText(h).width>T*.5?T:0,P=m.top-r+(m.height-(w+R))/2+w;t.fillText(h,m.left-a+A,P)})}var xe;function Tn(t,e,n,a){let r=t.getTransform(),o=r.a,u=r.d,l=Math.max(0,Math.floor(e.x*o+r.e)),i=Math.max(0,Math.floor(e.y*u+r.f)),s=Math.min(t.canvas.width,Math.ceil((e.x+e.w)*o+r.e))-l,f=Math.min(t.canvas.height,Math.ceil((e.y+e.h)*u+r.f))-i;if(s<1||f<1)return;let c=Math.ceil(a*o*3);xe??(xe=document.createElement("canvas")),xe.width=s+2*c,xe.height=f+2*c;let d=xe.getContext("2d");d&&(d.imageSmoothingEnabled=!1,d.drawImage(t.canvas,l,i,s,f,c,c,s,f),d.drawImage(xe,c,c,1,f,0,c,c,f),d.drawImage(xe,c+s-1,c,1,f,c+s,c,c,f),d.drawImage(xe,0,c,s+2*c,1,0,0,s+2*c,c),d.drawImage(xe,0,c+f-1,s+2*c,1,0,c+f,s+2*c,c),t.save(),t.beginPath(),t.roundRect(e.x,e.y,e.w,e.h,n),t.clip(),t.setTransform(1,0,0,1,0,0),t.globalAlpha=1,t.clearRect(l,i,s,f),t.filter=`blur(${a*o}px)`,t.drawImage(xe,l-c,i-c),t.restore())}function Mn(t,e){let n=t.position!=="static",a=(n||e)&&t.zIndex!=="auto"&&parseInt(t.zIndex,10)||0;return a?[a<0?0:3,a]:[n||t.opacity!=="1"||t.transform!=="none"||t.filter!=="none"||t.isolation==="isolate"||(t.backdropFilter||"none")!=="none"?2:1,0]}function An(t,e){if(!t||t==="none")return null;let n=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(t);if(n){let R=new Path2D;return R.addPath(new Path2D(n[1]),new DOMMatrix().translate(e.x,e.y)),R}let a=/^inset\((.*)\)$/s.exec(t);if(!a)return null;let[r,o=""]=a[1].split(/\s+round\s+/),u=(R,T)=>R.endsWith("%")?parseFloat(R)/100*T:parseFloat(R)||0,l=r.trim().split(/\s+/),i=u(l[0],e.h),s=u(l[1]??l[0],e.w),f=u(l[2]??l[0],e.h),c=u(l[3]??l[1]??l[0],e.w),d=Math.max(0,e.w-c-s),b=Math.max(0,e.h-i-f),w=new Path2D;return w.roundRect(e.x+c,e.y+i,d,b,Math.min(o?u(o.trim().split(/\s+/)[0],Math.min(d,b)):0,d/2,b/2)),w}var Pn=["Top","Right","Bottom","Left"],Be=(t,e)=>[2*t[0]-e[0],2*t[1]-e[1]],zt=t=>t.width<=0||t.height<=0||t.width<=1&&t.height<=1,gt;function Cn(t){if(gt?.of===t)return gt.is;let e;try{e=Intl.getCanonicalLocales(t)[0]}catch{}return gt={of:t,is:e},e}function ot(t,e,n){let{origin:a,region:r,pinnedIn:o,skip:u,onStale:l,cacheKey:i=document.documentElement.className,found:s}=n,f=a.left,c=a.top,d=[],b=p=>!r||p.right>r.left&&p.left<r.right&&p.bottom>r.top&&p.top<r.bottom,w=Cn(document.documentElement.lang),R=document.createRange(),T=(p,m,g=!1,h=getComputedStyle(p),A)=>{if(u?.(p)||h.display==="none"||h.visibility==="hidden")return;let P=m*Number(h.opacity);if(P<.01)return;if(!g&&p!==e&&(h.position==="fixed"||h.position==="sticky")){d.push({element:p,opacity:m}),s?.pinned.push(p);return}let C=()=>{let S=/flex|grid/.test(h.display),B=[];if(h.contentVisibility==="hidden")return;let Y=p instanceof HTMLDetailsElement&&!p.open?p.querySelector(":scope > summary"):void 0;for(let D of p.childNodes){if(Y!==void 0&&D!==Y)continue;if(!(D instanceof Element)){B.push({node:D,childStyle:null,layer:1,z:0});continue}let M=getComputedStyle(D),N;if(M.position!=="fixed"&&M.position!=="sticky"&&M.display!=="contents"&&(N=D.getBoundingClientRect(),zt(N)||!b(N)))continue;let[J,G]=Mn(M,S);B.push({node:D,childStyle:M,layer:J,z:G,rect:N})}B.sort((D,M)=>D.layer-M.layer||D.z-M.z);for(let{node:D,childStyle:M,rect:N}of B)M?T(D,P,!1,M,N):D.nodeType===Node.TEXT_NODE&&(t.globalAlpha=P,En(t,D,h,f,c,w,b,R))};if(h.display==="contents"){C();return}let _=A??p.getBoundingClientRect();if(zt(_)||!b(_))return;if(s){if(g)s.touched=!0;else if(!s.loose){let S=p.style;s.loose=h.animationName!=="none"||h.backgroundImage!=="none"&&h.backgroundAttachment.includes("fixed")||!!S&&!!(S.transform||S.translate||S.rotate||S.scale)}}let H={x:_.left-f,y:_.top-c,w:_.width,h:_.height},V=An(h.clipPath,H);V&&(t.save(),t.clip(V));try{x(p,h,_,H,P,C)}finally{V&&t.restore()}},x=(p,m,g,h,A,P)=>{let C=Math.min(parseFloat(m.borderTopLeftRadius)||0,g.width/2,g.height/2),_=/blur\(([\d.]+)px\)/.exec(m.backdropFilter);_&&Tn(t,h,C,Number(_[1])),t.globalAlpha=A;let H=m.backgroundClip!=="text";if(H&&je(m.backgroundColor)&&(t.beginPath(),t.roundRect(h.x,h.y,h.w,h.h,C),t.fillStyle=m.backgroundColor,t.fill()),H&&m.backgroundImage!=="none"){let S={...h};r&&(S.x=Math.max(h.x,r.left-f),S.y=Math.max(h.y,r.top-c),S.w=Math.min(h.x+h.w,r.right-f)-S.x,S.h=Math.min(h.y+h.h,r.bottom-c)-S.y);let B=m.backgroundAttachment.includes("fixed")?{x:-f,y:-c,w:innerWidth,h:innerHeight}:h;t.save(),t.beginPath(),t.roundRect(h.x,h.y,h.w,h.h,C),t.clip(),Sn(t,m,B,S,l),t.restore()}if(m.borderWidth!=="0px"){let S=Pn.map(O=>({width:parseFloat(m[`border${O}Width`])||0,line:m[`border${O}Style`],color:m[`border${O}Color`]})),[B,Y,D,M]=S.map(O=>O.width),N=S.every(O=>O.width===B&&O.line===S[0].line&&O.color===S[0].color),J=[[h.x,h.y],[h.x+h.w,h.y],[h.x+h.w,h.y+h.h],[h.x,h.y+h.h]],G=[[h.x+M,h.y+B],[h.x+h.w-Y,h.y+B],[h.x+h.w-Y,h.y+h.h-D],[h.x+M,h.y+h.h-D]];S.forEach(({width:O,line:Z,color:ae},y)=>{if(!(!(O>0)||Z==="none"||!je(ae)||N&&y>0)){if(t.save(),t.beginPath(),N)t.roundRect(h.x+O/2,h.y+O/2,h.w-O,h.h-O,Math.max(0,C-O/2));else{let[z,j,E,I]=[J[y],J[(y+1)%4],G[(y+1)%4],G[y]];C>0&&(t.roundRect(h.x,h.y,h.w,h.h,C),t.clip(),t.beginPath());for(let[be,K]of[Be(z,I),Be(j,E),Be(E,j),Be(I,z)])t.lineTo(be,K);t.clip(),t.beginPath();let ee=[(z[0]+I[0])/2,(z[1]+I[1])/2],X=[(j[0]+E[0])/2,(j[1]+E[1])/2];t.moveTo(...Be(ee,X)),t.lineTo(...Be(X,ee))}t.lineWidth=O,t.strokeStyle=ae,t.setLineDash(Z==="dashed"?[4,3]:[]),t.stroke(),t.restore()}})}if(p instanceof SVGSVGElement){wn(t,p,m.color,h,l,i);return}if(p instanceof HTMLCanvasElement){p.width&&p.height&&_e(p)&&t.drawImage(p,h.x,h.y,h.w,h.h);return}if(p instanceof HTMLImageElement){let S=p.currentSrc||p.src;if(!S)return;let B=p.complete&&p.naturalWidth&&_e(p,S)?p:It(S);vt(B,l)&&_e(B,S)&&Ft(t,B,B.naturalWidth,B.naturalHeight,h,C,m);return}if(p instanceof HTMLVideoElement){p.readyState>=2&&p.videoWidth&&_e(p,p.currentSrc)&&Ft(t,p,p.videoWidth,p.videoHeight,h,C,m);return}let V=p!==e&&m.overflow!=="visible"&&p!==document.body&&p!==document.documentElement;V&&(t.save(),t.beginPath(),t.roundRect(h.x,h.y,h.w,h.h,C),t.clip()),P(),V&&t.restore()};T(e,1);for(let p=0;p<d.length;p++){if(o){let m=d[p].element.getBoundingClientRect();if(!(m.right>o.left&&m.left<o.right&&m.bottom>o.top&&m.top<o.bottom))continue}T(d[p].element,d[p].opacity,!0)}t.globalAlpha=1}var $=(t,e=0,n=1)=>Math.max(e,Math.min(t,n)),it=()=>getComputedStyle(document.documentElement).backgroundColor,kn={drive(t){let e,n=!0;function a(){n&&t()&&n&&(e=requestAnimationFrame(a))}return e=requestAnimationFrame(a),()=>{n=!1,cancelAnimationFrame(e)}}},We=()=>kn;var oe={span:420,reach:1.15,in:360,release:220,run:1100,ramp:140,ringIn:120,peek:.08,tight:28,pull:.16,falloff:.45,haze:16,crest:22,trough:8,wake:14,split:2},Fn=120,Ln=`#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,Dn=`#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2  uRes;     // the field, CSS px
uniform float uDpr;
uniform vec2  uO;       // the point, CSS px from the field's top left
uniform float uSpan;    // the length the lean is measured by, CSS px
uniform float uReach;   // where the field ends, CSS px from the point
uniform float uScale;   // 0..1, how hard the page moves, by the span
uniform float uGather;  // 0..1, pull towards the point (a lean its caller drives: up to 2)
uniform float uHaze;    // 0..1, how much the gather softens
uniform float uFront;   // the crest, CSS px from the point
uniform float uWidth;   // crest half-width, CSS px
uniform float uRing;    // 0..1, ripple strength (fades as it travels)
uniform vec2  uLean;    // the pull at the point, and the share of the span it fades over
uniform vec4  uWave;    // the haze, the crest, the trough and the wake, CSS px
uniform float uSplit;   // how far apart the colours are read at the crest, CSS px
uniform vec4  uKeep;    // what is left as it is: its centre and its half size, CSS px (no size: nothing is)
uniform float uKeepR;   // its corner radius, CSS px

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  // The field ends where nothing is moved any more: past it the page itself shows.
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);

  // Gather: read further out near the point, so the page there is drawn in towards it. The
  // softening rings it: the point is where something is about to stand, and the blur comes in around it.
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);

  // The crest pushes the page on as it passes and a weaker trough behind it pulls back, so the
  // surface ripples and springs flat. It runs out of the point, every way alike.
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow(abs((u + 2.6) / 1.4), 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  // Heaviest just behind the crest, easing out ahead of it and over a longer run behind.
  blur += uWave.w * uScale * uRing * exp(-pow(abs((u * 0.5 + 0.2) / 0.9), 2.0));

  move *= within;
  blur *= within;

  // The picture shows only where it differs from the page under it.
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  // What was pressed is left as it is, live: the page leans in around it.
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    shown *= smoothstep(-0.5, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  // Where it does not show, the picture is not read at all. (Only this: the lines above stay as
  // they are written. Keeping the ripple's own lines for when a ripple runs would spare three
  // exponentials a pixel, and the compiler then rounds one value in two million another way.)
  if (shown <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 sp = px + move;
  vec4 col = soft(sp, blur);

  // A hairline of colour either side of the crest, as soft as the page around it.
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }

  outColor = vec4(col.rgb * shown, shown);
}`,st=.19;function Bn(t,e,n,a){let r=l=>l*t*Math.exp(-l/n)+e*Math.exp(-2*l/n);if(t*n/Math.E+e*Math.exp(-96/n)<st)return 0;if(r(a)>=st)return a;let o=Math.min(n,a);if(r(o)<st)return o;let u=a;for(let l=0;l<24;l++){let i=(o+u)/2;r(i)>=st?o=i:u=i}return u}var ze;function Gt(){if(ze!==void 0)return ze;ze=null;let t=document.createElement("canvas"),e=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1}),n=document.createElement("canvas"),a=n.getContext("2d");if(!e||!a)return null;let r=(f,c)=>{let d=e.createShader(f);return d?(e.shaderSource(d,c),e.compileShader(d),d):null},o=r(e.VERTEX_SHADER,Ln),u=r(e.FRAGMENT_SHADER,Dn),l=e.createProgram();if(!o||!u||!l)return null;if(e.attachShader(l,o),e.attachShader(l,u),e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS)){for(let f of[o,u])e.getShaderParameter(f,e.COMPILE_STATUS)||console.warn("[liquid-glass] gather shader failed to compile",e.getShaderInfoLog(f));return null}e.useProgram(l),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let i=e.getAttribLocation(l,"aPos");e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0),e.uniform1i(e.getUniformLocation(l,"uPage"),0);let s={};for(let f of["uRes","uDpr","uO","uSpan","uReach","uScale","uGather","uHaze","uFront","uWidth","uRing","uLean","uWave","uSplit","uKeep","uKeepR"])s[f]=e.getUniformLocation(l,f);return t.setAttribute("aria-hidden","true"),t.setAttribute("data-glass-skip",""),t.setAttribute("data-glass-gather",""),t.style.cssText="position:fixed;z-index:2147482999;pointer-events:none;margin:0",t.addEventListener("webglcontextlost",()=>{Me?.end(),ze=null}),ze={canvas:t,gl:e,at:s,tex:null,tw:0,th:0,picture:n,ctx:a},ze}var Me=null;function Ot(t,e,n,a){if(!wt())return null;let r=We(),o=Gt();if(!r||!o)return null;let{canvas:u,gl:l,at:i,picture:s,ctx:f}=o,c=Math.max(120,e.span??oe.span),d=c*oe.reach,b=Math.max(0,Math.floor(t.x-d)),w=Math.max(0,Math.ceil(e.above??0),Math.floor(t.y-d)),R=Math.min(innerWidth,Math.ceil(t.x+d)),T=Math.min(innerHeight,Math.ceil(t.y+d)),x=R-b,p=T-w;if(x<8||p<8)return null;let m=Math.min(2,devicePixelRatio||1),g=Me?.gather??0;Me?.end();let h=E=>E.hasAttribute("data-glass-skip")||!!e.skip?.(E),A=!1,P=()=>{A=!1,f.setTransform(m,0,0,m,0,0),f.fillStyle=it(document.body),f.fillRect(0,0,x,p),ot(f,document.body,{origin:{left:b,top:w},region:{left:b,top:w,right:R,bottom:T},skip:h,onStale:()=>void(A=!0)}),l.texSubImage2D(l.TEXTURE_2D,0,0,0,l.RGBA,l.UNSIGNED_BYTE,s),l.generateMipmap(l.TEXTURE_2D)},C=()=>document.getAnimations().some(E=>{if(E.playState!=="running")return!1;let I=E.effect?.target;if(!I)return!1;for(let X=I;X;X=X.parentElement)if(h(X))return!1;let ee=I.getBoundingClientRect();return ee.width>0&&ee.height>0&&ee.right>b&&ee.left<R&&ee.bottom>w&&ee.top<T});s.width=Math.round(x*m),s.height=Math.round(p*m),u.width=s.width,u.height=s.height,u.style.left=`${b}px`,u.style.top=`${w}px`,u.style.width=`${x}px`,u.style.height=`${p}px`,l.viewport(0,0,u.width,u.height),l.activeTexture(l.TEXTURE0),!o.tex||o.tw!==s.width||o.th!==s.height?(o.tex&&l.deleteTexture(o.tex),o.tex=l.createTexture(),l.bindTexture(l.TEXTURE_2D,o.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR_MIPMAP_LINEAR),l.texStorage2D(l.TEXTURE_2D,Math.floor(Math.log2(Math.max(s.width,s.height)))+1,l.RGBA8,s.width,s.height),o.tw=s.width,o.th=s.height):l.bindTexture(l.TEXTURE_2D,o.tex),P();let _=performance.now(),H=$(c/600,.25,1),V=.5*d/Math.sqrt(oe.tight);l.uniform2f(i.uRes,x,p),l.uniform1f(i.uDpr,m),l.uniform2f(i.uO,t.x-b,t.y-w),l.uniform1f(i.uSpan,c),l.uniform1f(i.uReach,d),l.uniform1f(i.uScale,H),l.uniform1f(i.uWidth,V);let S=oe.pull,B=oe.falloff*c,Y=(e.haze??oe.haze)*H;l.uniform2f(i.uLean,S,oe.falloff),l.uniform4f(i.uWave,e.haze??oe.haze,oe.crest,oe.trough,oe.wake),l.uniform1f(i.uSplit,oe.split);let D=e.keep&&parseFloat(getComputedStyle(e.keep).borderTopLeftRadius)||0,M="",N=()=>{let E=e.keep?.getBoundingClientRect(),I=E?`${E.left},${E.top},${E.width},${E.height}`:"";!E||I===M||(M=I,l.uniform4f(i.uKeep,E.left+E.width/2-b,E.top+E.height/2-w,E.width/2,E.height/2),l.uniform1f(i.uKeepR,Math.min(E.width/2,E.height/2,D)))};l.uniform4f(i.uKeep,0,0,0,0),l.uniform1f(i.uKeepR,0),N();let J=performance.now(),G=!1,O=()=>{},Z=()=>{G||(G=!0,O(),removeEventListener("scroll",ae,{capture:!0}),removeEventListener("resize",Z),u.remove(),Me===y&&(Me=null))},ae=()=>{a?.()||Z()},y={end:Z,gather:g};Me=y;let z=!0,j=()=>{if(G)return!1;let E=performance.now();a?.()||(A?P():E-_>=Fn&&(_=E,C()&&P())),e.keep?.isConnected&&!a?.()&&N();let I=n(E-J,g,d);if(!I)return Z(),!1;y.gather=I.gather;let ee=I.ring>0?d:Bn(Math.abs(I.gather)*S,Math.abs(I.haze)*Y,B,d);if(ee<=0)return z||(z=!0,l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT)),!0;z=!1,l.uniform1f(i.uGather,I.gather),l.uniform1f(i.uHaze,I.haze),l.uniform1f(i.uFront,I.front),l.uniform1f(i.uRing,I.ring),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT);let X=Math.max(0,Math.floor((t.x-b-ee-1)*m)),be=Math.min(u.width,Math.ceil((t.x-b+ee+1)*m)),K=Math.max(0,Math.floor((t.y-w-ee-1)*m)),ce=Math.min(u.height,Math.ceil((t.y-w+ee+1)*m)),me=be-X<u.width||ce-K<u.height;return me&&(l.enable(l.SCISSOR_TEST),l.scissor(X,u.height-ce,Math.max(0,be-X),Math.max(0,ce-K))),l.drawArrays(l.TRIANGLES,0,3),me&&l.disable(l.SCISSOR_TEST),!0};return addEventListener("scroll",ae,{capture:!0,passive:!0}),addEventListener("resize",Z),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),document.body.appendChild(u),O=r.drive(j),{end:Z,canvas:u}}function wt(){return typeof window>"u"||document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches?!1:!!We()&&!!Gt()}function Ht(t,e={}){Me||Ot(t,e,()=>null)?.end()}var Ut=2;function Nt(t,e={}){let n=0,a=0,r=0,o=0,u=!1,l=Ot(t,e,(i,s,f)=>({gather:n,haze:a,front:r*f,ring:o}),()=>u);return l&&{lean:(i,s=i)=>{n=$(i,0,Ut),a=$(s)},ripple:(i,s)=>{r=$(i),o=$(s,0,Ut)},still:()=>void(u=!0),end:l.end,canvas:l.canvas}}var qt={colorful:{colors:[[255,201,21],[126,196,255],[180,40,230],[235,100,160],[255,176,122],[154,160,255],[127,217,238]],ahead:[255,122,182],behind:[90,190,255]},green:{colors:[[53,186,0],[140,235,90],[0,196,110],[190,250,130],[40,160,60],[110,225,160],[90,210,40]],ahead:[196,255,120],behind:[0,150,70]},ocean:{colors:[[40,120,255],[90,200,255],[20,80,200],[120,230,240],[60,150,255],[150,180,255],[0,180,220]],ahead:[150,230,255],behind:[30,70,220]},sunset:{colors:[[255,140,60],[255,90,120],[255,200,80],[240,70,90],[255,170,120],[220,90,200],[255,120,80]],ahead:[255,220,120],behind:[200,60,160]},mono:{colors:[[240,240,245],[200,205,215],[255,255,255],[170,175,190],[225,228,235],[190,195,205],[245,245,250]],ahead:[255,255,255],behind:[160,165,180]}};function Vt(t){let e={type:t,anticipation:.5,travel:2.28,launchGap:0,linger:-.35,rimFade:3.03,returnSpeed:1.45,pull:24,inhale:56,gatherGlow:.33,gatherDots:1,amplitude:34,lensWidth:150,aberration:.78,swell:22,blur:18,blurAhead:90,blurBehind:240,lead:130,tail:300,strength:.92,rimWidth:14,rimUnevenness:1,rimStrength:.82,rimSoftness:343,cornerRadius:62,rimPulse:.6,hairlineWidth:1.5,hairlineOpacity:.9,hairlineWhite:.95,hairlineLinger:.47,hairlineFade:3,orientation:.5,particleCount:64,particleSize:1.8,particleReach:150,particleFlight:30,particleGap:24,particleLife:2.19,particleSpread:1,palette:qt.colorful};return t!=="center"?e:{...e,anticipation:.25,travel:3.43,rimFade:2.51,hairlineLinger:.96,strength:.6,rimStrength:.6,aberration:0,gatherGlow:0,gatherDots:0,particleCount:89,particleLife:3.93,particleSpread:.64,palette:qt.green,cornerRadius:48,pull:14.4,inhale:33.6,amplitude:20.4,lensWidth:90,swell:13.2,blur:10.8,blurAhead:54,blurBehind:144,lead:78,tail:180,rimSoftness:205.8,particleReach:90,particleFlight:18,particleGap:11}}function yt(t){return t.anticipation+Math.max(t.travel*.6,t.linger+t.rimFade,t.linger+t.hairlineLinger+t.hairlineFade,t.particleLife)}function Rt(t,e,n,a){let r=(o,u,l)=>{let i=1-o;return 3*i*i*o*u+3*i*o*o*l+o*o*o};return o=>{if(o<=0)return 0;if(o>=1)return 1;let u=0,l=1;for(let i=0;i<24;i++){let s=(u+l)/2;r(s,t,n)<o?u=s:l=s}return r((u+l)/2,e,a)}}var Yt=Rt(.22,1,.36,1),Qe=[.22,1,.36,1],$t=Yt;function _n(t){let e=t.easeX1??.22,n=t.easeY1??1,a=t.easeX2??.36,r=t.easeY2??1;return e===.22&&n===1&&a===.36&&r===1?Yt:((e!==Qe[0]||n!==Qe[1]||a!==Qe[2]||r!==Qe[3])&&(Qe=[e,n,a,r],$t=Rt(Math.min(Math.max(e,0),1),n,Math.min(Math.max(a,0),1),r)),$t)}var Xt=Rt(.42,0,.58,1),ie=(t,e,n)=>{let a=Math.min(Math.max((n-t)/(e-t),0),1);return a*a*(3-2*a)};function St(){return{ox:0,oy:0,tilt:0,spine:0,radius:0,moved:0,squash:1,time:0,energy:0,swell:0,width:0,height:0,gravity:0,glow:0,clearRadius:0,hairClearRadius:0,rim:0,sparkle:0,flying:0,launched:!1,hasCleared:!1,ring:!1,sideways:!1,hold:0}}var Ie=60,Wn=1.4,zn=.22,In=.5,Un=100,Gn=.45,On=.2,Hn=.55;function Kt(t,e,n,a,r,o,u){let l=yt(r),i=Math.min(Math.max(t,0),1)*l,s=i-r.anticipation,f=ie(0,Math.max(r.anticipation,.001),i),c=Math.min(Math.max(s/r.travel,0),1),d=_n(r)(c),b=r.type==="center",w=r.type==="horizontal",R=b?1:Wn,T=e.x+e.w/2,x=e.y+e.h/2,p=Math.min(e.w,e.h)/2,m=w?e.h:e.w,g=b?0:Math.max(0,m/2-p),h=w?Math.PI/2:0,A=Math.cos(h),P=Math.sin(h),C=0;if(!b&&o){let j=w?o.y-x:o.x-T;C=Math.min(Math.max(j/Math.max(m/2,1),-1),1)}let _=C*m/2*r.orientation,H=C*r.orientation*Gn,V=h+H,S=ie(0,.45,d),B=Math.cos(V),Y=Math.sin(V),D=0;for(let j=0;j<4;j++){let E=(j&1?n:0)-T-_*A,I=(j&2?a:0)-x-_*P;D=Math.max(D,Math.hypot((B*E+Y*I)*R,-Y*E+B*I))}let M=D+(r.swell+Ie)*R,N=1-ie(On,Hn,c),J=p+Math.max(r.launchGap,0),G=s<0?J+r.inhale*(1-f):J+(M+Un-J)*d,O=Math.min(In*Math.max(r.gatherGlow,0),1),Z=p-r.rimSoftness,ae=D+(r.rimSoftness+r.swell)*R,y=u??St(),z=ie(0,.1,d);return y.ox=T+_*z*A,y.oy=x+_*z*P,y.tilt=h+H*z,y.spine=g*(1-S),y.radius=G,y.moved=d,y.squash=1+(R-1)*ie(0,.5,d),y.time=i,y.energy=ie(0,.05,c)*N,y.swell=r.swell*ie(0,.3,d),y.width=n,y.height=a,y.gravity=r.pull*f*(1-ie(0,zn,s)),y.glow=s<0?O*f:(O+(1-O)*ie(0,.07,c))*N,y.clearRadius=Z+(ae-Z)*Xt((s-r.linger)/Math.max(r.rimFade,.01)),y.hairClearRadius=Z+(ae-Z)*Xt((s-r.linger-r.hairlineLinger)/Math.max(r.hairlineFade,.01)),y.rim=r.rimStrength*ie(0,.1,c)*(1-ie(.9,1,i/l)),y.sparkle=ie(0,Math.max(r.anticipation,.001)*.35,i),y.flying=Math.max(s,0),y.launched=s>0,y.hasCleared=G>M,y.ring=b,y.sideways=w,y.hold=b?p:0,y}var Ae=7,Nn=new Float32Array(Ae*3),xt=(t,e,n)=>{let a=Math.sin(t*e+n)*43758.5453;return a-Math.floor(a)};function jt(t,e,n,a,r){let o=Math.max(e/2-a,0),u=Math.max(n/2-a,0),l=4*(o+u+.5*Math.PI*a),i=Nn;for(let s=0;s<Ae;s++){let f=xt(s,12.9898,1.3),c=xt(s,78.233,4.1),d=xt(s,39.425,2.7),b=l*(s+.35*f)/Ae+t*(-22+44*c)*(1+2*r),w=l/Ae*(.2+.25*d),R=(.25+.3*r)*Math.sin(t*(1.1+1.2*f)*(1+r)+s*2.4);i[s*3]=b,i[s*3+1]=w,i[s*3+2]=(.2+2.6*c)*(1+R)}return i}var qn=.22,$n=.3,lt=(t,e,n)=>{let a=Math.sin(t*12.9898+e*78.233+n*37.719)*43758.5453;return a-Math.floor(a)};function Zt(t){let e=[];for(let n=0;n<Math.round(t.particleCount);n++){let a=n+1,r=u=>a*u%1,o=r(.5497004779);e.push({index:a,column:(r(.7548776662)*2-1)*.92,heading:r(.7548776662)*2*Math.PI,pace:.35+.72*Math.sqrt(r(.8191725134)),drift:15+50*r(.6710436067),sway:3+11*r(.4142135624),swayRate:2.5+3.5*r(.7320508076),twinkleRate:8+12*r(.2360679775),phase:r(.6180339887)*2*Math.PI,life:t.particleLife*(.4+.6*r(.6457513111)),size:t.particleSize*(.55+.45*o*o),brightness:.3+.7*r(.6055512755),hop:.16+.14*r(.1231056256),hopOffset:r(.472135955)})}return e}function Qt(t,e,n,a,r={x:0,y:0,a:0}){let o=.5+.5*Math.sin(e.time*t.twinkleRate+t.phase),u=t.brightness*(.7+.3*o),l=Math.min(Math.max(a.particleSpread,0),1),i=n.x+n.w/2,s=n.y+n.h/2;if(!e.launched){let m=e.time/t.hop+t.hopOffset,g=Math.floor(m),h=m-g,A=ie(0,.25,h)*(1-ie(.55,1,h)),P=1-ie(a.anticipation*.75,a.anticipation,e.time),C=e.sparkle*A*P*u*a.gatherDots;if(e.ring){let y=lt(t.index,g,1)*2*Math.PI,z=Math.min(n.w,n.h)/2+a.particleGap+a.particleFlight,E=z+Math.max(a.particleReach-z,0)*lt(t.index,g,2)-a.particleFlight*h*h;return r.x=i+Math.cos(y)*E,r.y=s+Math.sin(y)*E,r.a=C,r}let _=(e.sideways?n.h:n.w)/2,H=(e.sideways?n.w:n.h)/2,V=(lt(t.index,g,1)*2-1)*(_+24),S=a.particleGap+a.particleFlight,B=S+Math.max(a.particleReach-S,0)*lt(t.index,g,2),Y=Math.min(n.w,n.h)/2,D=H+B,M=Math.min(Math.max(V,-_+Y),_-Y),N=e.sideways?i+D:i+V,J=e.sideways?s+V:s-D,G=(e.sideways?i+H:i+M)-N,O=(e.sideways?s+M:s-H)-J,Z=Math.max(Math.hypot(G,O),1),ae=a.particleFlight*h*h;return r.x=N+G/Z*ae,r.y=J+O/Z*ae,r.a=C,r}let c=(1-ie(t.life*.55,t.life,e.flying))*u,d=t.sway*Math.sin(t.swayRate*e.flying+t.phase)*Math.min(e.flying/.25,1);if(e.ring){let m=Math.min(n.w,n.h)/2,g=m+((e.radius-m)*t.pace+t.drift*e.flying)*l,h=Math.cos(t.heading),A=Math.sin(t.heading);return r.x=e.ox+h*g-A*d,r.y=e.oy+A*g+h*d,r.a=c,r}let b=Math.min(n.w,n.h)/2,w=1+qn*e.moved*t.pace*l,R=t.column*(e.sideways?n.h:n.w)/2*w+d,T=(b+(e.radius-b)*t.pace*l)*(1-$n*t.column*t.column)+t.drift*e.flying*l,x=Math.cos(e.tilt),p=Math.sin(e.tilt);return r.x=e.ox+x*R+p*T,r.y=e.oy+p*R-x*T,r.a=c,r}function ut(t){let e=i=>{let s=i/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)},[n,a,r]=[e(t[0]),e(t[1]),e(t[2])],o=Math.cbrt(.4122214708*n+.5363325363*a+.0514459929*r),u=Math.cbrt(.2119034982*n+.6806995451*a+.1073969566*r),l=Math.cbrt(.0883024619*n+.2817188376*a+.6299787005*r);return[.2104542553*o+.793617785*u-.0040720468*l,1.9779984951*o-2.428592205*u+.4505937099*l,.0259040371*o+.7827717662*u-.808675766*l]}var Et=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,Xn=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float r = ceil(uSigma * 3.0);
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (float i = -48.0; i <= 48.0; i += 1.0) {
    if (abs(i) > r) continue;
    float w = exp(-0.5 * i * i / (uSigma * uSigma));
    acc += texture(uTex, vUv + uStep * i) * w;
    wsum += w;
  }
  outColor = acc / wsum;
}`,Vn=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`,Yn=`#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uPx;
uniform float uF[19];
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uR0;
uniform sampler2D uR1;
uniform sampler2D uR2;
uniform int uContent;
uniform int uRevealed;
uniform int uLens;
uniform int uLive;
uniform int uSame;
uniform int uRound;
uniform float uFloor;
uniform float uRelease;
uniform float uAmplitude;
uniform float uLensWidth;
uniform float uAberration;
uniform float uBlur;
uniform float uBlurAhead;
uniform float uBlurBehind;
uniform float uNear;
uniform vec3 uPal[9];
uniform int uPalCount;
uniform vec3 uAhead;
uniform vec3 uBehind;
uniform float uLead;
uniform float uTail;
uniform float uStrength;
uniform float uRimWidth;
uniform float uRimSoftness;
uniform float uCorner;
uniform float uUneven;
uniform float uPulse;
uniform float uHairW;
uniform float uHairO;
uniform float uHairWhite;
uniform vec3 uLumps[${Ae}];
out vec4 outColor;

const float coverZone = ${Ie.toFixed(1)};
const float PI = 3.14159265;

struct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };

float heldAt(vec2 p) {
  if (uF[16] <= 0.0) return 1.0;
  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));
}

Field fieldAt(vec2 p) {
  vec2 raw = p - vec2(uF[0], uF[1]);
  float cs = cos(uF[14]), sn = sin(uF[14]);
  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);
  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];
  float mx = q.x * squash;
  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);
  float l = max(length(v), 1e-3);
  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;
  float g = max(length(grad), 1e-3);
  float bend;
  if (uF[15] > 0.5) {
    float a = atan(q.y, q.x);
    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);
  } else {
    float s = mx * 0.0058;
    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);
  }
  vec2 n = grad / g;
  Field o;
  o.d = (l - radius) / g + swell * bend;
  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);
  o.q = q;
  o.raw = raw;
  o.g = g;
  return o;
}

/* The progressive blur, as the stacked blurred copies: near over sharp, far
   over that, each taking over where the last ends.

   Every read names its level. These calls sit inside branches that differ
   from one pixel to the next, where the derivatives a plain texture() picks
   its mip level from are undefined: along each branch's boundary it would
   read a far smaller level, and draw the boundary as a thin dotted line. */
vec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {
  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;
  vec3 col = textureLod(a, uv, 0.0).rgb;
  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);
  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);
  return col;
}

const vec3 spectrum[5] = vec3[5](
  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)
);

vec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {
  if (dot(split, split) < 0.0625) {
    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);
  }
  vec3 o = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float along = float(i) / 4.0 * 2.0 - 1.0;
    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);
    o += c * spectrum[i];
  }
  return o;
}

float continuousRectSDF(vec2 p, vec2 halfSize, float radius) {
  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - a);
  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);
  const float n = 3.26;
  vec2 u = q / a;
  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);
  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));
  return (norm - 1.0) * a / max(length(gg), 1e-3);
}

/* The area's edge: the continuous corners of an iOS screen, or the circular
   ones CSS draws. */
float edgeSDF(vec2 p, vec2 halfSize, float radius) {
  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);
  float r = min(radius, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 perimeterAt(vec2 p, vec2 halfSize, float r) {
  float ex = max(halfSize.x - r, 0.0);
  float ey = max(halfSize.y - r, 0.0);
  float arc = 0.5 * PI * r;
  float P = 4.0 * (ex + ey + arc);
  float ax = abs(p.x), ay = abs(p.y);
  if (ax > ex && ay > ey) {
    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);
    float a, base;
    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }
    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }
    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }
    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }
    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);
  }
  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));
  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);
  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);
}

float rimThickness(float s, float P) {
  float t = 0.08;
  for (int i = 0; i < ${Ae}; i++) {
    float ds = s - uLumps[i].x;
    ds -= P * floor(ds / P + 0.5);
    float k = ds / uLumps[i].y;
    t += uLumps[i].z * exp(-k * k);
  }
  return t / 1.0498;
}

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

vec3 paletteAt(float u) {
  float x = fract(u) * float(uPalCount);
  int i = min(int(x), uPalCount - 1);
  int j = i + 1 == uPalCount ? 0 : i + 1;
  float m = fract(x);
  m = m * m * (3.0 - 2.0 * m);
  return mix(uPal[i], uPal[j], m);
}

vec3 oklabToSRGB(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);

  if (uLive == 0) {
    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);
    return;
  }

  Field w = fieldAt(p);
  float energy = uF[6], gravity = uF[10];
  float held = heldAt(p);

  // \u2500\u2500\u2500 The two screens, through the swell (waveLens) \u2500\u2500\u2500
  vec2 s = p;
  vec2 split = vec2(0.0);
  if (uLens == 1) {
    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));
    float lift = exp(-u * u);
    float r = max(length(w.raw), 1.0);
    vec2 swollen = w.n * energy * uAmplitude * lift * held;
    vec2 inward = w.raw / r;
    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;
    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;
  }
  // The progressive blur, read where the pixel is (waveBlurMask).
  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);
  float radius = energy * uBlur * exp(-bu * bu) * held;
  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);
  tn = tn * tn * (3.0 - 2.0 * tn);
  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);
  tf = tf * tf * (3.0 - 2.0 * tf);

  float cover = 1.0;
  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);
  if (uContent == 0) cover = 0.0;

  // How much of this pixel the canvas owns. All of it when opaque; over a
  // page, only what the wave changes: where the lens moves, splits or blurs
  // the screen, and where the revealed screen has taken over from the
  // content the page is still showing. Each reaches 1 well before its
  // effect can be seen, so the hand-over to the page has no seam.
  float own = uFloor;
  if (own < 1.0) {
    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));
    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));
    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so
    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)
    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;
    if (uSame == 0 && uContent == 1) own = max(own, (1.0 - smoothstep(0.9, 1.0, cover)) * kept);
  }

  vec3 col = vec3(0.0);
  if (own > 0.0) {
    if (uSame == 1) {
      col = lensed(0, s, split, tn, tf);
    } else {
      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;
      if (showRevealed) col = lensed(1, s, split, tn, tf);
      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);
    }
  }

  // \u2500\u2500\u2500 The colour (waveBand) \u2500\u2500\u2500
  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];
  vec2 c = p - uSize * 0.5;
  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);
  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);
  if (glow <= 0.0 && !nearEdge) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  bool ring = uF[15] > 0.5;
  float turn = atan(w.q.y, w.q.x);
  float along = w.q.x * 0.0068;
  float lobes = ring
    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)
    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);
  float bandA = 0.0;
  if (glow > 0.0 && d < uLead) {
    if (d >= 0.0) {
      float k = 1.0 - d / uLead;
      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    } else {
      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);
    }
    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;
  }
  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);
  float rimA = 0.0;
  float hairA = 0.0;
  float shimmer = 0.5;
  if (nearEdge) {
    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);
    float thickness = 1.0;
    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);
    float hk = inset / (uRimWidth * thickness);
    float hug = exp(-hk * hk);
    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);
    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);
    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);
    if (uHairW > 0.0) {
      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);
      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);
      hairA = line * reached * hairKept * rim * uHairO
        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))
        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);
    }
  }
  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);
  float total = 1.0 - (1.0 - a) * (1.0 - hairA);
  if (total <= 0.0005) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));
  vec3 lab = paletteAt(flow);
  lab = mix(lab, uAhead, 0.5 * exp(-pow((d - 30.0) / 50.0, 2.0)));
  lab = mix(lab, uBehind, 0.5 * exp(-pow((d + 84.0) / 72.0, 2.0)));
  lab.yz *= 1.22;
  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * exp(-pow((d + 8.0) / 26.0, 2.0)));
  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);
  rimLab.yz *= 1.1;
  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));
  vec3 rgb = oklabToSRGB(lab);
  if (hairA > 0.0) {
    vec3 hair = mix(oklabToSRGB(rimLab), vec3(1.0), uHairWhite * (0.5 + 0.5 * shimmer));
    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;
  }
  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;
  // The colour over the screens, as the band view over the transition \u2014
  // premultiplied, so it lies as well over the page where the canvas is clear.
  float over = clamp(total + noise, 0.0, 1.0);
  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));
}`,Kn=`#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`,jn=`#version 300 es
precision highp float;
in float vA;
uniform float uScale;
uniform float uPoint;
out vec4 outColor;
void main() {
  float a = fract(vA);
  float size = floor(vA) / 10.0;
  float r = length(gl_PointCoord - 0.5) * uPoint;
  float edge = size * uScale * 0.5;
  float cov = clamp(edge - r + 0.5, 0.0, 1.0);
  outColor = vec4(vec3(1.0) * a * cov, a * cov);
}`;function Jt(t,e,n){let a=t.createShader(e);if(t.shaderSource(a,n),t.compileShader(a),!t.getShaderParameter(a,t.COMPILE_STATUS))throw new Error(`${e===t.VERTEX_SHADER?"vertex":"fragment"} shader: ${t.isContextLost()?"context lost":t.getShaderInfoLog(a)}`);return a}function ct(t,e,n){let a=t.createProgram();if(t.attachShader(a,Jt(t,t.VERTEX_SHADER,e)),t.attachShader(a,Jt(t,t.FRAGMENT_SHADER,n)),t.bindAttribLocation(a,0,"aPos"),t.bindAttribLocation(a,0,"aDot"),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(a)||"link");let r=new Map;return{p:a,loc:u=>(r.has(u)||r.set(u,t.getUniformLocation(a,u)),r.get(u))}}var Zn=["uC0","uC1","uC2","uR0","uR1","uR2"],Pe=7;function en(t){let e=t;return{w:e.naturalWidth||e.videoWidth||e.displayWidth||e.width||1,h:e.naturalHeight||e.videoHeight||e.displayHeight||e.height||1}}var ht=class{constructor(e,n={}){this.canvas=e;ne(this,"gl");ne(this,"quad");ne(this,"dots");ne(this,"main");ne(this,"blur");ne(this,"copy");ne(this,"dot");ne(this,"screens",{content:null,revealed:null});ne(this,"blank",null);ne(this,"sizePt",{w:1,h:1});ne(this,"farBlur",-1);ne(this,"field",new Float32Array(19));ne(this,"dotsSize",0);ne(this,"pal",new Float32Array(27));ne(this,"palKey",null);ne(this,"ahead",new Float32Array(3));ne(this,"behind",new Float32Array(3));ne(this,"alpha");ne(this,"ok");ne(this,"scratches",new Map);this.alpha=!!n.alpha;let a=e.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:this.alpha,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(this.ok=!!a,this.gl=a,!a){this.quad=this.dots=null,this.main=this.blur=this.copy=this.dot=null;return}this.main=ct(a,Et,Yn),this.blur=ct(a,Et,Xn),this.copy=ct(a,Et,Vn),this.dot=ct(a,Kn,jn),this.quad=a.createBuffer(),a.bindBuffer(a.ARRAY_BUFFER,this.quad),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),a.STATIC_DRAW),this.dots=a.createBuffer()}get lost(){return!this.ok||this.gl.isContextLost()}get maxTextureSize(){return this.ok?this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE):0}has(e){return!!this.screens[e]}texture(e,n,a,r=!1){let o=this.gl,u=o.createTexture();return o.bindTexture(o.TEXTURE_2D,u),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a?o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,a):o.texImage2D(o.TEXTURE_2D,0,o.RGBA,e,n,0,o.RGBA,o.UNSIGNED_BYTE,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,r?o.LINEAR_MIPMAP_LINEAR:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),r&&o.generateMipmap(o.TEXTURE_2D),u}target(e,n){let a=this.gl,r=this.texture(e,n),o=a.createFramebuffer();return a.bindFramebuffer(a.FRAMEBUFFER,o),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,r,0),{tex:r,fb:o,w:e,h:n}}drop(e){e&&(this.gl.deleteTexture(e.tex),this.gl.deleteFramebuffer(e.fb))}quadDraw(e){let n=this.gl;n.useProgram(e.p),n.bindBuffer(n.ARRAY_BUFFER,this.quad),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.drawArrays(n.TRIANGLE_STRIP,0,4)}blurred(e,n,a,r,o){let u=this.gl,l=n/this.sizePt.w,i=r*l,s=Math.max(1,Math.round(i/5)),f=Math.max(1,Math.round(n/s)),c=Math.max(1,Math.round(a/s)),d=o;(!d||d.w!==f||d.h!==c)&&(this.drop(d),d=this.target(f,c));let b=this.scratch(f,c);u.viewport(0,0,f,c),u.bindFramebuffer(u.FRAMEBUFFER,d.fb),u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,e),u.useProgram(this.copy.p),u.uniform1i(this.copy.loc("uTex"),0),u.uniform1f(this.copy.loc("uLod"),Math.log2(s)),this.quadDraw(this.copy);let w=i/s;return u.useProgram(this.blur.p),u.uniform1i(this.blur.loc("uTex"),0),u.uniform1f(this.blur.loc("uSigma"),Math.max(w,.01)),u.bindFramebuffer(u.FRAMEBUFFER,b.fb),u.bindTexture(u.TEXTURE_2D,d.tex),u.uniform2f(this.blur.loc("uStep"),1/f,0),this.quadDraw(this.blur),u.bindFramebuffer(u.FRAMEBUFFER,d.fb),u.bindTexture(u.TEXTURE_2D,b.tex),u.uniform2f(this.blur.loc("uStep"),0,1/c),this.quadDraw(this.blur),u.bindFramebuffer(u.FRAMEBUFFER,null),d}scratch(e,n){let a=`${e}x${n}`,r=this.scratches.get(a);return r||(r=this.target(e,n),this.scratches.set(a,r)),r}setScreen(e,n,a,r,o="content"){if(!this.ok)return;let u=this.gl,{w:l,h:i}=en(e);this.sizePt.w=n,this.sizePt.h=a;let s=this.screens[o];s&&(s.w!==l||s.h!==i)&&(this.dropScreen(s),s=null),s?(u.bindTexture(u.TEXTURE_2D,s.sharp),u.pixelStorei(u.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),u.texImage2D(u.TEXTURE_2D,0,u.RGBA,u.RGBA,u.UNSIGNED_BYTE,e),u.generateMipmap(u.TEXTURE_2D)):s={sharp:this.texture(l,i,e,!0),near:null,far:null,w:l,h:i},s.near=this.blurred(s.sharp,s.w,s.h,Pe,s.near),s.far=this.blurred(s.sharp,s.w,s.h,Math.max(r,Pe),s.far),this.screens[o]=s,this.farBlur=r}setSize(e,n){this.sizePt.w=Math.max(e,1),this.sizePt.h=Math.max(n,1)}clearScreen(e){this.ok&&(this.dropScreen(this.screens[e]),this.screens[e]=null)}dropScreen(e){e&&(this.gl.deleteTexture(e.sharp),this.drop(e.near),this.drop(e.far))}patchScreen(e,n,a,r){if(!this.ok)return;let o=this.screens[e];if(!o)return;let{w:u,h:l}=en(n);if(a<0||r<0||a+u>o.w||r+l>o.h)return;let i=this.gl;i.bindTexture(i.TEXTURE_2D,o.sharp),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.texSubImage2D(i.TEXTURE_2D,0,a,r,i.RGBA,i.UNSIGNED_BYTE,n),i.generateMipmap(i.TEXTURE_2D)}reblur(e){if(!this.ok)return;let n=this.screens[e];n&&(n.near=this.blurred(n.sharp,n.w,n.h,Pe,n.near),n.far=this.blurred(n.sharp,n.w,n.h,Math.max(this.farBlur,Pe),n.far))}setBlur(e){if(!(!this.ok||e===this.farBlur)){this.farBlur=e;for(let n of[this.screens.content,this.screens.revealed])n&&(n.far=this.blurred(n.sharp,n.w,n.h,Math.max(e,Pe),n.far))}}clear(){if(!this.ok)return;let e=this.gl;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,this.canvas.width,this.canvas.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)}blankTexture(){if(!this.blank){let e=this.gl;this.blank=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.blank),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)}return this.blank}render(e,n,a,r,o={}){if(!this.ok)return;let u=this.screens.content;if(!u&&!this.alpha)return;if(!e&&this.alpha){this.clear();return}let l=o.same?u:this.screens.revealed??u,i=this.gl,s=this.canvas.width,f=this.canvas.height;i.bindFramebuffer(i.FRAMEBUFFER,null),i.viewport(0,0,s,f),i.disable(i.BLEND);let c=this.main;i.useProgram(c.p);let d=u?null:this.blankTexture();for(let g=0;g<6;g++){let h=g<3?u:l,A=h?g%3===0?h.sharp:g%3===1?h.near.tex:h.far.tex:d;i.activeTexture(i.TEXTURE0+g),i.bindTexture(i.TEXTURE_2D,A),i.uniform1i(c.loc(Zn[g]),g)}i.uniform2f(c.loc("uSize"),this.sizePt.w,this.sizePt.h),i.uniform2f(c.loc("uPx"),s,f);let b=!!e;if(i.uniform1i(c.loc("uLive"),b?1:0),!e){i.uniform1i(c.loc("uRevealed"),0),this.quadDraw(c);return}let w=u?Math.min(Math.max(o.gain??1,0),1):0,R=e.energy*w,T=e.gravity*w,x=this.field;x[0]=e.ox,x[1]=e.oy,x[2]=e.spine,x[3]=e.radius,x[4]=e.squash,x[5]=e.time,x[6]=R,x[7]=e.swell,x[8]=e.width,x[9]=e.height,x[10]=T,x[11]=e.glow,x[12]=e.clearRadius,x[13]=e.rim,x[14]=e.tilt,x[15]=e.ring?1:0,x[16]=e.hold,x[17]=e.launched?1:0,x[18]=e.hairClearRadius,i.uniform1fv(c.loc("uF"),x);let p=R>0;i.uniform1i(c.loc("uContent"),e.hasCleared?0:1),i.uniform1i(c.loc("uRevealed"),e.launched?1:0),i.uniform1i(c.loc("uLens"),p||T>0?1:0),i.uniform1i(c.loc("uSame"),o.same||l===u?1:0),i.uniform1i(c.loc("uRound"),o.round?1:0),i.uniform1f(c.loc("uFloor"),Math.min(Math.max(o.floor??(this.alpha?0:1),0),1)),i.uniform1f(c.loc("uRelease"),Math.max(o.release??0,0)),i.uniform1f(c.loc("uAmplitude"),n.amplitude),i.uniform1f(c.loc("uLensWidth"),n.lensWidth),i.uniform1f(c.loc("uAberration"),n.aberration),i.uniform1f(c.loc("uBlur"),p?Math.max(n.blur,Pe):0),i.uniform1f(c.loc("uBlurAhead"),n.blurAhead),i.uniform1f(c.loc("uBlurBehind"),n.blurBehind),i.uniform1f(c.loc("uNear"),Pe);let m=Math.min(n.palette.colors.length,9);if(this.palKey!==n.palette){this.palKey=n.palette;for(let g=0;g<m;g++)this.pal.set(ut(n.palette.colors[g]),g*3);this.ahead.set(ut(n.palette.ahead)),this.behind.set(ut(n.palette.behind))}if(i.uniform3fv(c.loc("uPal"),this.pal),i.uniform1i(c.loc("uPalCount"),Math.max(m,1)),i.uniform3fv(c.loc("uAhead"),this.ahead),i.uniform3fv(c.loc("uBehind"),this.behind),i.uniform1f(c.loc("uLead"),n.lead),i.uniform1f(c.loc("uTail"),n.tail),i.uniform1f(c.loc("uStrength"),n.strength),i.uniform1f(c.loc("uRimWidth"),n.rimWidth),i.uniform1f(c.loc("uRimSoftness"),n.rimSoftness),i.uniform1f(c.loc("uCorner"),n.cornerRadius),i.uniform1f(c.loc("uUneven"),n.rimUnevenness),i.uniform1f(c.loc("uPulse"),n.rimPulse),i.uniform1f(c.loc("uHairW"),n.hairlineWidth),i.uniform1f(c.loc("uHairO"),n.hairlineOpacity),i.uniform1f(c.loc("uHairWhite"),n.hairlineWhite),i.uniform3fv(c.loc("uLumps"),a),this.quadDraw(c),r&&r.count>0){let g=this.dot;i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.useProgram(g.p),i.uniform2f(g.loc("uSize"),this.sizePt.w,this.sizePt.h);let h=s/this.sizePt.w;i.uniform1f(g.loc("uScale"),h),i.uniform1f(g.loc("uPoint"),Math.ceil((n.particleSize+1)*h)+2),i.bindBuffer(i.ARRAY_BUFFER,this.dots),this.dotsSize<r.data.length&&(i.bufferData(i.ARRAY_BUFFER,r.data.byteLength,i.DYNAMIC_DRAW),this.dotsSize=r.data.length),i.bufferSubData(i.ARRAY_BUFFER,0,r.data,0,r.count*3),i.enableVertexAttribArray(0),i.vertexAttribPointer(0,3,i.FLOAT,!1,0,0),i.drawArrays(i.POINTS,0,r.count),i.disable(i.BLEND)}}prime(e,n,a,r,o={}){if(!this.ok)return;let u=this.gl;u.enable(u.SCISSOR_TEST),u.scissor(0,0,1,1),this.render(e,n,a,r,o),u.disable(u.SCISSOR_TEST),this.clear()}dispose(){if(!this.ok)return;let e=this.gl;this.dropScreen(this.screens.content),this.dropScreen(this.screens.revealed),this.screens={content:null,revealed:null},this.blank&&e.deleteTexture(this.blank),this.blank=null;for(let n of this.scratches.values())this.drop(n);this.scratches.clear();for(let n of[this.main,this.blur,this.copy,this.dot])e.deleteProgram(n.p);e.deleteBuffer(this.quad),e.deleteBuffer(this.dots)}};var Qn=["top","bottom","left","right","center"],Oe={look:"wave",wave:{},letGo:240,from:"top",colors:null,edge:0,tones:1,soft:0,dusk:0,wake:600,line:30,dots:.5,linger:.5,drag:.2,dragCurve:3,dragHaze:1,warm:3e3,gather:1500,hold:1.35,strike:1.8,sink:0,beat:0,snap:700,ripple:1,rippleRun:900,release:1200,run:1700,ramp:140,peek:.08,tight:15,curve:.4,alpha:1.1,brightness:1.8,dim:1.8,swell:.3,palette:{a:[.3868,.4775,.9051],b:[.3987,.2431,.0931],c:[.5,.5,.5],d:[.4333,.0268,.7671]}},Jn=`
html[data-sweep] { view-transition-name: root !important; }
html[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }
html[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }
html[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }
html[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }
@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }
html[data-sweep]::view-transition { pointer-events: none; }
html[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }
html[data-sweep]::view-transition-image-pair(*) { isolation: auto; }
html[data-sweep]::view-transition-old(*),
html[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
html[data-sweep]::view-transition-old(root) { z-index: 2; }
html[data-sweep]::view-transition-new(root) { z-index: 1; }
html[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }
html[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }
html[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }
html[data-sweep]::view-transition-old(sweep-lean),
html[data-sweep]::view-transition-old(sweep-band),
html[data-sweep]::view-transition-old(sweep-keep) { display: none; }
html[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }
`,tn=200,mt=["pointerdown","wheel","keydown"],er=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`,tr=`
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;    // 0..1 along the travel
uniform float uAlpha;
uniform float uTight;
uniform vec2  uTravel;      // where the crest starts and ends, in screens from the side it leaves
uniform float uFrom;        // 0 top, 1 bottom, 2 left, 3 right, 4 a ring from uOrigin
uniform vec2  uOrigin;      // where the ring opens, in pixels from the top left corner
uniform float uEdge;        // how far in from the edges its colour is left, in pixels (0: none)
uniform float uWake;        // how long the wake behind the front is, in pixels (0: a crest)
uniform float uLine;        // how thick the pale line at the front is, in pixels
uniform float uDots;        // how many specks of light the wake carries, 0..1
uniform float uDpr;
uniform float uLinger;      // how far past an edge the front is when its colour has gone, in screens
uniform vec4  uUnder;       // what a ring comes out from under: its centre and half size, in pixels (no size: nothing)
uniform float uUnderR;      // its corner radius, in pixels
uniform float uUnderA;      // 0..1, how much of it is still kept clear of the band
uniform float uDusk;        // 0..1, how much the page away from uOrigin darkens (while it leans in)
uniform float uTones;       // how far the colours run across the band and along it
uniform float uStops;       // 1: four colours of its own, 0: the palette
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform float uHue;
uniform float uBrightness;
uniform float uSwell;
uniform float uCurve;       // how far the ends trail the middle, in screen heights
uniform float uCenter;      // where the curve centres, 0..1 across
uniform vec3  uPalA;
uniform vec3  uPalB;
uniform vec3  uPalC;
uniform vec3  uPalD;

#define PI 3.14159265359

vec3 pal(float t) {
  if (uStops < 0.5) return uPalA + uPalB * cos(2.0 * PI * (uPalC * t + uPalD));
  // Four colours in a ring, each run into the next.
  float f = fract(t) * 4.0;
  float k = smoothstep(0.0, 1.0, fract(f));
  if (f < 1.0) return mix(uC0, uC1, k);
  if (f < 2.0) return mix(uC1, uC2, k);
  if (f < 3.0) return mix(uC2, uC3, k);
  return mix(uC3, uC0, k);
}

// The page under the band darkens a little while it leans in, least at the point it leans towards.
vec4 dusked(vec4 c) {
  if (uDusk <= 0.0) return c;
  vec2 at = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float near = exp(-distance(at, uOrigin) / (0.45 * min(uRes.x, uRes.y)));
  return vec4(c.rgb, c.a + (1.0 - c.a) * uDusk * (1.0 - near));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 s = vec2(uv.x, 1.0 - uv.y);   // from the top left corner
  // What a ring comes out from under is left clear: the band is drawn around it, not over it.
  float clear = 1.0;
  if (uUnder.z > 0.0) {
    vec2 q = abs(s * uRes - uUnder.xy) - uUnder.zw + uUnderR;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uUnderR;
    clear = mix(1.0, smoothstep(-0.5 * uDpr, 0.5 * uDpr, edge), uUnderA);
  }
  float pos = uTravel.x + uProgress * (uTravel.y - uTravel.x);
  float cross = s.x;
  float unit = uRes.y;   // what d is measured in, in pixels
  float d;
  if (uFrom > 3.5) {
    // A ring: how far out from where it opened, in screen heights.
    d = distance(s * uRes, uOrigin) / uRes.y - pos;
  } else {
    // A band: away from the side it leaves, down the screen from the top.
    bool sideways = uFrom > 1.5;
    float axis = sideways ? s.x : s.y;
    if (sideways) cross = s.y;
    if (mod(uFrom, 2.0) > 0.5) axis = 1.0 - axis;
    float shape = sideways ? uRes.x / uRes.y : uRes.y / uRes.x;
    if (sideways) unit = uRes.x;

    // The ends trail the middle on a parabola.
    float c = (cross - uCenter) / 0.5;
    float cc = clamp(c, -1.0, 1.0);
    d = axis - pos + uCurve * cc * cc;
    // Measured square to the band, not along its travel: its slanted ends would come out thinner.
    // Past the end of the curve (a band centred on something near a side of the screen runs
    // straight from there on) the measure is let go over a quarter of the screen, not at once:
    // the band would change its width along a line.
    float bend = 2.0 * uCurve * cc / 0.5 * (1.0 - smoothstep(1.0, 1.5, abs(c))) * shape;
    d /= sqrt(1.0 + bend * bend);
  }
  if (uWake > 0.5 && uStops > 0.5) {
    // A front with a wake. From the front back: a pale line, the light colour, the vivid one,
    // then the deep one thinning out; ahead of it, a faint dark haze.
    float far = d * unit;
    vec2 at = s * uRes;
    float turn = uFrom > 3.5 ? atan(at.y - uOrigin.y, at.x - uOrigin.x) / (2.0 * PI) : cross;
    float uneven = 1.0 + uTones * (sin(turn * 2.0 * PI * 3.0 + uTime * 0.6) * 0.18 + sin(turn * 2.0 * PI * 7.0 - uTime * 0.4) * 0.08);
    float b = max(-far, 0.0) / (uWake * uneven);
    float a = max(far, 0.0) / (uWake * 0.3);
    vec3 wakeCol = b < 0.07 ? mix(uC3, uC2, b / 0.07) : b < 0.22 ? mix(uC2, uC1, (b - 0.07) / 0.15) : mix(uC1, uC0, clamp((b - 0.22) / 0.4, 0.0, 1.0));
    float wakeA = step(far, 0.0) * min(0.9 * exp(-b * 4.5) + 0.35 * (1.0 - smoothstep(0.35, 1.0, b)), 1.0);
    float hazeA = step(0.0, far) * 0.45 * exp(-a * a * 1.6);
    vec3 rgb = uC0 * 0.45 * hazeA + wakeCol * wakeA;
    float alpha = hazeA + wakeA;

    // Specks of light in the wake, each in a cell of its own, coming and going.
    vec2 cell = floor(at / (16.0 * uDpr));
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 spot = (cell + 0.2 + 0.6 * vec2(fract(h * 17.0), fract(h * 71.0))) * 16.0 * uDpr;
    float speck = step(1.0 - uDots * 0.35, h) * (1.0 - smoothstep(0.5 * uDpr, 1.5 * uDpr, distance(at, spot)));
    speck *= (0.5 + 0.5 * sin(uTime * 3.0 + h * 40.0)) * step(far, 0.0) * (1.0 - smoothstep(0.1, 1.0, b));
    rgb = rgb * (1.0 - speck) + vec3(speck);
    alpha = alpha * (1.0 - speck) + speck;

    // The colour it leaves on the edges of the screen: pale as it arrives, then vivid, then deep, then gone.
    float behindIt = max(-d, 0.0);
    float inset = min(min(at.x, uRes.x - at.x), min(at.y, uRes.y - at.y)) / max(uEdge, 1.0);
    float age = clamp(behindIt / uLinger, 0.0, 1.0);
    vec3 rimCol = age < 0.12 ? mix(uC3, uC2, age / 0.12) : age < 0.4 ? mix(uC2, uC1, (age - 0.12) / 0.28) : mix(uC1, uC0, (age - 0.4) / 0.6);
    rimCol = mix(rimCol, uC0, clamp(inset * 0.6, 0.0, 1.0));
    float rimA = exp(-inset * inset) * smoothstep(0.0, 0.04, behindIt) * (1.0 - smoothstep(0.55, 1.0, age)) * step(0.5, uEdge);
    rgb = rgb * (1.0 - rimA) + rimCol * rimA;
    alpha = alpha * (1.0 - rimA) + rimA;

    // The line at the front, over all of it.
    float line = 0.85 * exp(-far * far / (uLine * uLine));
    rgb = rgb * (1.0 - line) + mix(uC3, vec3(1.0), 0.6) * line;
    alpha = alpha * (1.0 - line) + line;

    float k = min(uAlpha, 1.0);
    gl_FragColor = dusked(vec4(rgb * uBrightness * k, alpha * k) * clear);
    return;
  }

  float band = exp(-d * d * uTight);

  // The slope of the crest, as if it stood up from the page: the colours turn with it.
  float slope = -2.0 * d * uTight * band;
  vec3 N = normalize(vec3(0.0, -slope * 0.18, 1.0));

  // A short, faint wake behind the crest, and a halo while it is mid-screen.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;
  float halo = exp(-d * d * 2.5) * 0.05 * 4.0 * uProgress * (1.0 - uProgress);
  // The colour it leaves on the edges of the screen, where it has passed.
  vec2 px = s * uRes;
  float inset = min(min(px.x, uRes.x - px.x), min(px.y, uRes.y - px.y)) / max(uEdge, 1.0);
  float rim = exp(-inset * inset) * smoothstep(0.0, 0.12, behind) * step(0.5, uEdge);
  float intensity = clamp(max(band, trail) + halo * (1.0 - band) + rim, 0.0, 1.0);

  float ripple = sin(cross * 12.0 + uv.y * 3.0 + uTime * 0.40) * 0.015;
  float t = N.y * 0.08 + uv.y * 0.90 + cross * 0.16 + ripple + uHue + 0.04;
  // Several tones at once: the colours run across the band, front to back, and drift along it.
  float along = uFrom > 3.5 ? atan(s.y * uRes.y - uOrigin.y, s.x * uRes.x - uOrigin.x) / (2.0 * PI) : cross;
  t += uTones * (d * 2.4 + sin(along * 2.0 * PI * 2.0 + uTime * 0.30) * 0.14 + sin(along * 2.0 * PI * 5.0 - uTime * 0.22) * 0.06);
  // Neighbouring hues run into one another instead of standing in lanes (less so with tones on: they would run into one).
  float near = mix(0.18, 0.05, clamp(uTones, 0.0, 1.0));
  vec3 col = (pal(t) * 0.50 + pal(t - near) * 0.25 + pal(t + near) * 0.25) * uBrightness;

  vec3 H = normalize(normalize(vec3(0.35, 0.55, 0.9)) + vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
  float spec = pow(clamp(dot(N, H), 0.0, 1.0), 80.0);

  // Weaker as it comes on and as it leaves the screen.
  float entry = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));
  float bodyA = intensity * uAlpha * entry;
  float high = band * uAlpha * entry * uSwell;
  vec3 emit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * high;
  gl_FragColor = dusked(vec4(col * bodyA + emit, min(bodyA + (fresnel * 0.4 + spec * 0.9) * high, 1.0)) * clear);
}`,Ue;function nn(){if(Ue!==void 0)return Ue;Ue=null;let t=document.createElement("canvas"),e=t.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!e)return null;let n=(i,s)=>{let f=e.createShader(i);return f?(e.shaderSource(f,s),e.compileShader(f),f):null},a=n(e.VERTEX_SHADER,er),r=n(e.FRAGMENT_SHADER,tr),o=e.createProgram();if(!a||!r||!o)return null;if(e.attachShader(o,a),e.attachShader(o,r),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))return console.warn("[sweep] the band shader failed to compile",e.getShaderInfoLog(r)),null;e.useProgram(o),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let u=e.getAttribLocation(o,"a");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0);let l={};for(let i of["uRes","uTime","uProgress","uAlpha","uTight","uTravel","uHue","uBrightness","uSwell","uCurve","uCenter","uFrom","uOrigin","uEdge","uWake","uLine","uDots","uDpr","uLinger","uUnder","uUnderR","uUnderA","uDusk","uTones","uStops","uC0","uC1","uC2","uC3","uPalA","uPalB","uPalC","uPalD"])l[i]=e.getUniformLocation(o,i);return t.setAttribute("aria-hidden","true"),t.setAttribute("data-glass-skip",""),t.setAttribute("data-sweep-band",""),t.style.cssText="position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0",t.addEventListener("webglcontextlost",()=>{t.remove(),Ue=void 0}),rn(),Ue={canvas:t,gl:e,at:l,hue:Math.random()*.4,born:performance.now()},Ue}function rn(){if(document.querySelector("style[data-sweep-css]"))return;let t=document.createElement("style");t.setAttribute("data-sweep-css",""),t.textContent=Jn,document.head.appendChild(t)}function dt(t){let e=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_ELEMENT),n=e.nextNode();for(;n;){let a=!0;if(!t.has(n)&&!n.hasAttribute("data-glass-gather")&&!n.hasAttribute("data-sweep-band")){let r=getComputedStyle(n),o=r.getPropertyValue("view-transition-name");o&&o!=="none"&&(n.setAttribute("data-sweep-unnamed",""),t.add(n)),a=r.display!=="none"}n=a?e.nextNode():nr(e)}}function nr(t){do if(t.nextSibling())return t.currentNode;while(t.parentNode());return null}function an(t){for(let e of t)e.removeAttribute("data-sweep-unnamed");t.clear()}var Je,rr=393*852,ar=9e6,or={anticipation:0,pull:0,inhale:0,gatherGlow:0,gatherDots:0};function on(){if(Je!==void 0)return Je;Je=null;let t=document.createElement("canvas"),e=new ht(t,{alpha:!0});if(!e.ok)return null;t.setAttribute("aria-hidden","true"),t.setAttribute("data-glass-skip",""),t.setAttribute("data-sweep-band",""),t.style.cssText="position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";let n=()=>{let r=document.createElement("canvas");return r.setAttribute("aria-hidden","true"),r.setAttribute("data-glass-skip",""),r.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none",r},a={canvas:t,renderer:e,pictures:[n(),n()],cut:null};t.addEventListener("webglcontextlost",()=>{t.remove();for(let r of a.pictures)r.remove();Je=void 0}),rn();try{let r=document.createElement("style");r.setAttribute("data-sweep-cut",""),document.head.appendChild(r);let o=r.sheet;o&&(o.insertRule("html[data-sweep]::view-transition-old(root) {}",0),o.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}",1),a.cut=[o.cssRules[0],o.cssRules[1]])}catch{}return Je=a,a}var ir=t=>{let[e,n,a]=ln(t);return[e*255,n*255,a*255]},ft=(t,e,n)=>[t[0]+(e[0]-t[0])*n,t[1]+(e[1]-t[1])*n,t[2]+(e[2]-t[2])*n];function sr(t,e){if(t){let[a,r,o,u]=[0,1,2,3].map(l=>ir(t[l%t.length]));return{colors:[r,o,a,u,r,ft(o,u,.5),ft(r,a,.5)],ahead:u,behind:a}}let n=a=>[0,1,2].map(r=>$(e.a[r]+e.b[r]*Math.cos(2*Math.PI*(e.c[r]*a+e.d[r])))*255);return{colors:[0,1,2,3,4,5,6].map(a=>n(a/7)),ahead:ft(n(.2),[255,255,255],.45),behind:ft(n(.7),[0,0,0],.3)}}function lr({point:t,keep:e,under:n,span:a,above:r,work:o,change:u,S:l,from:i,colors:s,taken:f,engine:c,w:d}){Se=!0;let b=e instanceof HTMLElement?e:null,w=b?.contains(document.activeElement)?document.activeElement:null;b&&(b.inert=!0);let R=()=>{!b||!b.inert||(b.inert=!1,w?.isConnected&&document.activeElement===document.body&&w.focus({preventScroll:!0}))},{canvas:T,renderer:x,pictures:p}=d,m=document.documentElement,g=innerWidth,h=innerHeight,A=f?.lean.canvas.isConnected?f:null,P=A?A.lean:hn(t,a,e,r),C=A?.gather??0,_=A?.haze??0,H=fn(e,t,l.sink,C),V=()=>l.beat>0?Ge(l.beat):void 0,S=i==="center",B=S?"center":i==="left"||i==="right"?"horizontal":"vertical",Y=i==="right",D=i==="top",M=$(Math.sqrt(g*h/rr),.6,2.2),N=g/M,J=h/M,G=Vt(B),O=G;for(let[v,F]of Object.entries({...or,...l.wave}))typeof F=="number"&&Number.isFinite(F)&&(O[v]=F);G.palette=sr(s,l.palette),G.cornerRadius=0,G.hairlineWidth/=Math.sqrt(M),G.particleSize/=Math.sqrt(M);let Z=yt(G),ae=Zt(G),y={data:new Float32Array(ae.length*3),count:0},z=St(),j={x:0,y:0,a:0},E=S&&n?.isConnected?n.getBoundingClientRect():null,I=Y?g-t.x:t.x,ee=D?h-t.y:t.y,X;if(S)X=E&&E.width>0?{x:E.left,y:E.top,w:E.width,h:E.height}:{x:I-29*M,y:ee-29*M,w:58*M,h:58*M};else if(B==="horizontal"){let v=Math.min(h*.5,240*M);X={x:-20*M,y:ee-v/2,w:40*M,h:v}}else{let v=Math.min(g-48*M,345*M);X={x:I-v/2,y:h-20*M,w:v,h:40*M}}let be={x:X.x/M,y:X.y/M,w:X.w/M,h:X.h/M},K=Math.min(2,devicePixelRatio||1,Math.sqrt(ar/(g*h))),ce=Math.max(1,Math.round(g*K)),me=Math.max(1,Math.round(h*K)),Ee=v=>v.hasAttribute("data-glass-skip")||v===e,Ce=(v,F)=>{let L=p[v];L.isConnected||document.body.appendChild(L),(L.width!==ce||L.height!==me)&&(L.width=ce,L.height=me);let U=L.getContext("2d");return U?(U.setTransform(Y?-K:K,0,0,D?-K:K,Y?ce:0,D?me:0),U.globalAlpha=1,U.fillStyle=it(document.body),U.fillRect(0,0,g,h),ot(U,document.body,{origin:{left:0,top:0},region:{left:0,top:0,right:g,bottom:h},skip:Ee}),x.setScreen(L,N,J,G.blur,F),!0):!1};T.width=ce,T.height=me,T.style.width=`${g}px`,T.style.height=`${h}px`,T.style.transform=Y||D?`scale(${Y?-1:1}, ${D?-1:1})`:"",x.clear();let ke=(v=0,F=0)=>{let L=z.radius-Ie;if(L<=0)return"none";let U=[],Q=(k,q)=>U.push(`${(k-v).toFixed(1)}px ${(q-F).toFixed(1)}px`);for(let[k,q]of[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]])Q(k*g,q*h);let te=Math.cos(z.tilt),W=Math.sin(z.tilt);for(let k=0;k<=56;k++){let q=k/56*Math.PI*2,re=((Math.cos(q)>=0?z.spine:-z.spine)+L*Math.cos(q))/z.squash,ge=L*Math.sin(q),Ye=(z.ox+te*re-W*ge)*M,Ke=(z.oy+W*re+te*ge)*M;Q(Y?g-Ye:Ye,D?h-Ke:Ke)}return`polygon(evenodd, ${U.join(", ")})`},He=Ie+G.swell+12,le="waiting",Ne=performance.now(),qe=0,se=0,et=0,Fe=1,he={gather:C,haze:_},ve=!1,de=null,pe=null,we=new Set,ye=()=>{for(let v of d.cut??[])v.style.clipPath=""},fe=()=>{let v=!!de&&!z.hasCleared;de?.skipTransition(),P?.end(),P=null,R(),v&&ve&&(ve=!1,Ce(1,"content"))},Le=v=>{fe(),v instanceof PointerEvent&&v.isPrimary&&v.button===0&&un(v)},Te=()=>{de=null,pe?.cancel(),pe=null,ye();for(let v of mt)removeEventListener(v,Le,!0);m.removeAttribute("data-sweep"),an(we),e?.removeAttribute("data-sweep-kept"),le==="run"&&fe()},$e=()=>{et=performance.now(),Fe=he.gather,le="run"},tt=v=>v.catch(()=>{}).then(()=>{fe(),ve=!1,Ce(0,"content"),requestAnimationFrame($e)}),Xe=()=>{le="turn",P?.still(),Ce(0,"content"),document.body.appendChild(T),dt(we),m.setAttribute("data-sweep",""),E&&e?.setAttribute("data-sweep-kept","");let v=Promise.resolve(),F=!1,L=document.startViewTransition(async()=>{v=Promise.resolve().then(u),F=!await Promise.race([v.then(()=>!0,()=>!0),Ge(tn).then(()=>!1)]),F||(ve=Ce(1,"revealed"),dt(we))});de=L,L.finished.catch(()=>{}).then(Te),L.ready.then(()=>{if(F){L.skipTransition(),tt(v);return}if(E)try{pe=m.animate({opacity:[1,0]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:"::view-transition-old(sweep-keep)"}),pe.pause()}catch{}for(let U of mt)addEventListener(U,Le,{capture:!0,passive:!0});$e()},()=>void tt(v))},Ve=()=>{P?.end(),P=null,H.end(),de?.skipTransition(),ye(),x.lost||x.clear(),T.remove(),Se=!1,R()};Promise.all([o,Ge(l.gather)]).then(V).then(()=>{qe=performance.now(),se=he.gather,le="snap"},Ve);let nt=E?Math.max(...[E.left,E.right].flatMap(v=>[E.top,E.bottom].map(F=>Math.hypot(v-(E.left+E.width/2),F-(E.top+E.height/2))))):0;return c.drive(()=>{if(!Se)return!1;let v=performance.now(),{gather:F,haze:L}=he;if(le==="waiting"||le==="snap"){let U=$((v-Ne)/(l.gather+l.beat));if(F=C+Math.max(0,l.hold-C)*ue(U)*U,L=_,le==="snap"){let Q=Math.max(l.strike,se),te=Q>0?l.snap*(1-se/Q):0,W=te>0?$((v-qe)/te):1;if(F=se+(Q-se)*sn(W),L=_+(1-_)*ue(W),W>=1)return he={gather:F,haze:L},P?.lean(F,L),H.to(F),Xe(),!0}}else if(le==="run"){if(x.lost)return Ve(),!1;let U=v-et,Q=$(U/(Z*1e3)),te=Math.max(0,1-U/Math.max(1,l.letGo))**2;if(F=Fe*te,L=Math.min(1,Fe)*te,Q>=1)return Ve(),!1;if(Kt(Q,be,N,J,G,null,z),de){if(z.hasCleared)fe();else if(d.cut){d.cut[0].style.clipPath=ke();let k=P?.canvas.getBoundingClientRect();d.cut[1].style.clipPath=k?ke(k.left,k.top):""}pe&&(pe.currentTime=ue($((z.radius*M-nt-24)/(.3*h)))*1e3)}let W=0;for(let k of ae)Qt(k,z,be,G,j),!(j.a<=.002)&&(y.data[W*3]=j.x,y.data[W*3+1]=j.y,y.data[W*3+2]=Math.floor(k.size*10)+Math.min(j.a,.999),W++);y.count=W,x.setSize(N,J),x.setBlur(G.blur),x.render(z,G,jt(Q*Z,N,J,0,G.rimPulse),y,{floor:0,gain:1,round:!0,same:!ve,release:ve?He:0})}return he={gather:F,haze:L},P?.lean(F,L),H.to(F),!0}),!0}var ue=t=>t*t*(3-2*t),sn=t=>1-(1-t)**3,ln=t=>{let e=t.replace("#",""),n=parseInt(e.length===3?e.replace(/./g,"$&$&"):e,16)||0;return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]},Ge=t=>new Promise(e=>setTimeout(e,t));function un(t){let e=r=>{if(a(),r.target!==document.documentElement)return;let o=document.elementFromPoint(t.clientX,t.clientY);!(o instanceof HTMLElement)||o===document.documentElement||(r.stopImmediatePropagation(),o.closest("a[href], button, input, select, textarea, summary, [tabindex]")?.focus({preventScroll:!0}),o.click())},n=setTimeout(()=>a(),1500),a=()=>{clearTimeout(n),removeEventListener("click",e,!0)};addEventListener("click",e,!0)}function ur({zone:t,along:e,lag:n,center:a,sideways:r,far:o}){let i=n+t,s=Math.ceil((i+t+1.5*e)/4),f=s*4,c=document.createElement("canvas");c.width=r?s:96,c.height=r?96:s;let d=c.getContext("2d");if(!d)return null;let b=d.createImageData(c.width,c.height);for(let T=0;T<96;T++){let x=$(((T+.5)/96-a)/.5,-1,1),p=i-n*x*x;for(let m=0;m<s;m++){let g=$(((m+.5)*4-p+t)/(2*t)),h=o?s-1-m:m;b.data[(r?T*c.width+h:h*c.width+T)*4+3]=Math.round(255*g*g*(3-2*g))}}d.putImageData(b,0,0);let w=c.toDataURL("image/png"),R=new Image;return R.src=w,R.decode?.().catch(()=>{}),{url:w,length:f,crest:i,read:R}}var Se=!1,cn=()=>typeof document<"u"&&!document.hidden&&typeof document.startViewTransition=="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches,hn=(t,e,n,a)=>Nt(t,{span:e??Math.min(innerWidth,innerHeight),keep:n,above:a,skip:n&&(r=>r===n)});function fn(t,e,n,a){let r=n>0&&t instanceof HTMLElement?t:null;if(!r)return{to:l=>{},end:()=>{}};let o=r.getBoundingClientRect(),u={origin:r.style.transformOrigin,transform:r.style.transform};return r.style.transformOrigin=`${e.x-o.left}px ${e.y-o.top}px`,{to:l=>void(r.style.transform=`scale(${(1/(1+n*oe.pull*Math.max(0,l-a))).toFixed(4)})`),end:()=>{r.style.transformOrigin=u.origin,r.style.transform=u.transform}}}var Tt=null;function mn({at:t,keep:e,under:n=e,span:a,above:r,tune:o,work:u,change:l,...i}){let s={...Oe,...o},f=i.from??s.from,c=i.colors!==void 0?i.colors:s.colors,d=Tt;Tt=null;let b=cn()&&!Se?We():null,w=b&&s.look==="wave"?on():null;if(b&&w)return lr({point:t,keep:e,under:n,span:a,above:r,work:u,change:l,S:s,from:f,colors:c?.length?c:null,taken:d,engine:b,w});let R=b&&nn();if(!b||!R)return d?.lean.end(),!1;Se=!0;let T=e instanceof HTMLElement?e:null,x=T?.contains(document.activeElement)?document.activeElement:null;T&&(T.inert=!0);let{canvas:p,gl:m,at:g}=R,h=document.documentElement,A=innerWidth,P=innerHeight,C=Math.min(2,devicePixelRatio||1),_=d?.lean.canvas.isConnected?d:null,H=_?_.lean:hn(t,a,e,r),V=_?.gather??0,S=_?.haze??0,B=fn(e,t,s.sink,V),Y=()=>s.beat>0?Ge(s.beat):void 0,D=c?.length?c:null,M=f==="center",N=f==="left"||f==="right",J=f==="bottom"||f==="right",G=s.wake>0&&!!D,O=Math.max(.2,s.linger),Z=G?O:Math.max(.2,Math.sqrt(4.6/s.tight)),ae=Math.hypot(Math.max(t.x,A-t.x),Math.max(t.y,P-t.y))/P,y=M?{start:0,end:ae+Z}:{start:-.2,end:1+Z+s.curve},z=$(N?t.y/P:t.x/A),j=(v,F)=>{let L=J?1-F:F;return N?[L*A,v*P]:[v*A,L*P]},E=(v,F=0,L=0)=>{let U=y.start+(y.end-y.start)*v,Q=[],te=(W,k)=>Q.push(`${(W-F).toFixed(1)}px ${(k-L).toFixed(1)}px`);if(M){let W=[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]];for(let[k,q]of W)te(k*A,q*P);for(let k=0;k<=48;k++){let q=k/48*Math.PI*2;te(t.x+Math.cos(q)*U*P,t.y+Math.sin(q)*U*P)}return`polygon(evenodd, ${Q.join(", ")})`}for(let W=0;W<=32;W++){let k=-.02+1.04*W/32,q=$((k-z)/.5,-1,1);te(...j(k,U-s.curve*q*q))}return te(...j(1.02,U+3)),te(...j(-.02,U+3)),`polygon(${Q.join(", ")})`},I=N?A:P,ee=M?0:Math.max(0,s.soft)*.5*I/Math.sqrt(s.tight),X=ee>0?ur({zone:ee,along:I,lag:s.curve*I,center:z,sideways:N,far:J}):null,be=((M?ae:1+s.curve+ee/I)-y.start)/(y.end-y.start);p.width=Math.round(A*C),p.height=Math.round(P*C),p.style.width=`${A}px`,p.style.height=`${P}px`,m.viewport(0,0,p.width,p.height),m.uniform2f(g.uRes,p.width,p.height),m.uniform1f(g.uTight,s.tight),m.uniform2f(g.uTravel,y.start,y.end),m.uniform1f(g.uHue,s.palette.a[0]>.5?.98:.93),m.uniform1f(g.uBrightness,h.getAttribute("data-theme")==="dark"?s.dim:s.brightness),m.uniform1f(g.uSwell,s.swell),m.uniform1f(g.uCurve,s.curve),m.uniform1f(g.uCenter,z),m.uniform1f(g.uFrom,Qn.indexOf(f)),m.uniform2f(g.uOrigin,t.x*C,t.y*C),m.uniform1f(g.uEdge,s.edge*C),m.uniform1f(g.uTones,s.tones),m.uniform1f(g.uWake,s.wake*C),m.uniform1f(g.uLine,Math.max(.5,s.line)*C),m.uniform1f(g.uDots,s.dots),m.uniform1f(g.uDpr,C),m.uniform1f(g.uLinger,O);let K=M&&n?n.getBoundingClientRect():null,ce=()=>{let v=n?.isConnected?n.getBoundingClientRect():null;if(!n||!v||v.width<=0)return;let F=Math.min(v.width/2,v.height/2,parseFloat(getComputedStyle(n).borderTopLeftRadius)||0);m.uniform4f(g.uUnder,(v.left+v.width/2)*C,(v.top+v.height/2)*C,v.width/2*C,v.height/2*C),m.uniform1f(g.uUnderR,F*C)};m.uniform4f(g.uUnder,0,0,0,0),K&&ce();let me=K?Math.max(Math.hypot(K.left-t.x,K.top-t.y),Math.hypot(K.right-t.x,K.top-t.y),Math.hypot(K.left-t.x,K.bottom-t.y),Math.hypot(K.right-t.x,K.bottom-t.y)):0,Ee=[(me+24)/(y.end*P),(me+24)/(y.end*P)+.3/y.end].map(v=>$(v,0,.98)),Ce=v=>1-ue($((v-Ee[0])/Math.max(.001,Ee[1]-Ee[0])));if(m.uniform1f(g.uStops,D?1:0),D)for(let v=0;v<4;v++)m.uniform3f(g[`uC${v}`],...ln(D[v%D.length]));let{a:ke,b:He,c:le,d:Ne}=s.palette;m.uniform3f(g.uPalA,ke[0],ke[1],ke[2]),m.uniform3f(g.uPalB,He[0],He[1],He[2]),m.uniform3f(g.uPalC,le[0],le[1],le[2]),m.uniform3f(g.uPalD,Ne[0],Ne[1],Ne[2]),m.clearColor(0,0,0,0),m.clear(m.COLOR_BUFFER_BIT),document.body.appendChild(p);let qe=s.hold>=s.strike,se="waiting",et=performance.now(),Fe=0,he=0,ve=0,de=1,pe=1,we={gather:V,haze:S,progress:0,strength:0},ye=null,fe=[],Le=new Set,Te=()=>{ye?.skipTransition(),H?.end(),H=null},$e=v=>{Te(),v instanceof PointerEvent&&v.isPrimary&&v.button===0&&un(v)},tt=()=>{ye=null;for(let v of fe)v.cancel();fe=[];for(let v of mt)removeEventListener(v,$e,!0);h.removeAttribute("data-sweep"),an(Le),e?.removeAttribute("data-sweep-kept"),se==="run"&&Te()},Xe=()=>{ve=performance.now(),de=we.strength,pe=we.gather,se="run"},Ve=()=>{se="turn",H?.still(),dt(Le),h.setAttribute("data-sweep",""),K&&e?.setAttribute("data-sweep-kept","");let v=Promise.resolve(),F=!1,L=document.startViewTransition(async()=>{v=Promise.resolve().then(l),F=!await Promise.race([v.then(()=>!0,()=>!0),Ge(tn).then(()=>!1)]),F||dt(Le)});ye=L,L.finished.catch(()=>{}).then(tt),L.ready.then(()=>{if(F){L.skipTransition(),v.catch(()=>{}).then(()=>{Te(),requestAnimationFrame(Xe)});return}let U=(k,q=0,re=0)=>{try{let ge=h.animate({clipPath:[E(0,q,re),E(1,q,re)]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:k});ge.pause(),fe.push(ge)}catch{}},Q=(k,q=0,re=0)=>{if(!X)return!1;try{let ge=pn=>{let Pt=(y.start+(y.end-y.start)*pn)*I-X.crest,Ct=J?I-Pt-X.length:Pt;return N?`${(Ct-q).toFixed(1)}px ${-re}px`:`${-q}px ${(Ct-re).toFixed(1)}px`},Ye=N?`${X.length}px ${P}px`:`${A}px ${X.length}px`,Ke=`url("${X.url}")`,At=h.animate({maskImage:[Ke,Ke],maskSize:[Ye,Ye],maskRepeat:["no-repeat","no-repeat"],maskPosition:[ge(0),ge(1)]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:k});return At.pause(),fe.push(At),!0}catch{return!1}},te=(k,q=0,re=0)=>void(Q(k,q,re)||U(k,q,re));te("::view-transition-old(root)");let W=H?.canvas.getBoundingClientRect();if(W&&te("::view-transition-new(sweep-lean)",W.left,W.top),K)try{let k=h.animate({opacity:[1,1,0,0],offset:[0,Ee[0],Ee[1],1]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:"::view-transition-old(sweep-keep)"});k.pause(),fe.push(k)}catch{}for(let k of mt)addEventListener(k,$e,{capture:!0,passive:!0});Xe()},()=>v.catch(()=>{}).then(()=>{Te(),Xe()}))},nt=()=>{H?.end(),H=null,B.end(),ye?.skipTransition(),p.remove(),Se=!1,T&&(T.inert=!1,x?.isConnected&&document.activeElement===document.body&&x.focus({preventScroll:!0}))};return Promise.all([u,Ge(s.gather)]).then(Y).then(()=>{Fe=performance.now(),he=we.gather,se="snap"},nt),b.drive(()=>{if(!Se)return!1;let v=performance.now(),{gather:F,haze:L,progress:U,strength:Q}=we,te={along:0,ring:0};if(se==="waiting"||se==="snap"){let W=$((v-et)/(s.gather+s.beat));if(F=V+Math.max(0,s.hold-V)*ue(W)*W,L=qe?Math.max(S,Math.min(1,F)):S,Q=(qe?1:.55)*ue(W),U=s.peek*ue(W),se==="snap"){let k=Math.max(s.strike,he),q=k>0?s.snap*(1-he/k):0,re=q>0?$((v-Fe)/q):1;F=he+(k-he)*sn(re),L=S+(1-S)*ue(re),Q=Math.max(Q,ue(re)),re>=1&&Ve()}}else if(se==="run"){let W=v-ve,k=$(W/s.run),q=Math.max(0,1-W/s.release)**2;F=pe*q,L=Math.min(1,pe)*q;let re=s.rippleRun>0?$(W/s.rippleRun):1;te={along:oe.peek+(1-oe.peek)*(1-(1-re)**2.4),ring:s.ripple*(1-re)**1.2*ue($(W/s.ramp))},U=s.peek+(1-s.peek)*(1-(1-k)**2.4),Q=(G?1-ue($((k-.7)/.3)):(1-k)**1.2)*(de+(1-de)*ue($(W/s.ramp)));for(let ge of fe)ge.currentTime=$(U)*1e3;if(ye&&U>=be&&Te(),k>=1)return nt(),!1}return we={gather:F,haze:L,progress:U,strength:Q},H?.lean(F,L),B.to(F),H?.ripple(te.along,te.ring),m.uniform1f(g.uTime,(v-R.born)/1e3),m.uniform1f(g.uProgress,U),m.uniform1f(g.uAlpha,$(Q*s.alpha,0,1.5)),m.uniform1f(g.uUnderA,se==="run"?Ce(U):1),m.uniform1f(g.uDusk,$(s.dusk)*$(F)),K&&ce(),m.clear(m.COLOR_BUFFER_BIT),m.drawArrays(m.TRIANGLE_STRIP,0,4),!0}),!0}function Mt(t,e=Oe.from){let n=t.getBoundingClientRect(),a=e==="center"&&t.matches('[role="slider"]'),r={x:a?n.right-n.height/2:n.left+n.width/2,y:n.top+n.height/2},o=0;for(let f of document.querySelectorAll("[data-sweep-above]"))o=Math.max(o,f.getBoundingClientRect().bottom);let u=o<r.y?o:0,l=e==="top"?{x:r.x,y:u}:e==="bottom"?{x:r.x,y:innerHeight}:e==="left"?{x:0,y:r.y}:e==="right"?{x:innerWidth,y:r.y}:r,i=e==="center"&&o<r.y?(r.y-o)/oe.reach:1/0,s=a&&t.querySelector('[data-glass-slide="disc"]')||t;return{at:l,keep:t.closest("[data-sweep-keep]")??t,under:s,span:Math.min(innerWidth,innerHeight,i),above:u,from:e}}function dn(t,e=Oe.from){if(typeof window>"u")return()=>{};let n=0,a=0,r=!1,o=[()=>{if(!t?.isConnected)return;let{at:i,keep:s,span:f,above:c}=Mt(t,e);Ht(i,{span:f??Math.min(innerWidth,innerHeight),keep:s,above:c,skip:s&&(d=>d===s)})},()=>void(Oe.look==="wave"&&on()?null:nn())],u=()=>{if(r)return;let i=!Se&&!Tt&&cn()&&We()?o.shift():void 0;if(i){try{i()}catch{}o.length&&l()}},l=()=>{typeof requestIdleCallback=="function"?a=requestIdleCallback(u,{timeout:2e3}):n=window.setTimeout(u,120)};return l(),()=>{r=!0,window.clearTimeout(n),a&&typeof cancelIdleCallback=="function"&&cancelIdleCallback(a)}}var cr={look:"band",gather:360,hold:1,strike:1,snap:440,release:220,run:2250,tight:28,curve:.12,alpha:1.1,brightness:1.15,dim:1.15,swell:.15,tones:0,soft:1.2,dusk:.09},hr={dark:{a:[.6845,.4668,.5485],b:[.3523,.3275,.4449],c:[.5,.5,.5],d:[.8777,.2144,.525]},light:{a:[.2145,.5587,.8347],b:[.258,.2285,.173],c:[.5,.5,.5],d:[.3511,.9302,.6401]}};window.runThemeSweep=(t,e,n)=>{let{at:a,keep:r,above:o}=Mt(t,"center");return mn({at:a,keep:r,above:o,from:"top",colors:null,tune:{...cr,palette:hr[e?"dark":"light"]},work:Promise.resolve(),change:n})};Oe.look="band";window.prepareThemeSweep=()=>{wt()&&dn()};})();
