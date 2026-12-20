(() => {'use strict';
  const drawings = {
  "languages": "<g stroke=\"white\" stroke-width=\"7\" stroke-linejoin=\"round\"><path d=\"M6 7Q6 2 12 3L37 5Q44 5 43 12L41 32Q41 38 34 37L22 36 11 44 13 34Q3 34 4 27Z\" fill=\"#ffd334\"/><path d=\"M28 25 51 27Q58 28 57 35L56 51Q55 57 48 56L44 56 43 63 34 55 28 54Q22 54 23 48L24 32Q24 25 28 25Z\" fill=\"#289cf3\"/></g><path d=\"m13 15 21 2m-22 7 14 1\" stroke=\"#b08616\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><circle cx=\"34\" cy=\"39\" r=\"3.8\" fill=\"white\"/><path d=\"m46 36 5 8-10-1Z\" fill=\"white\"/>",
  "themes": "<g fill=\"white\" stroke=\"white\" stroke-width=\"7.5\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"6\" width=\"36\" height=\"44\" rx=\"7\"/><rect x=\"24\" y=\"20\" width=\"33\" height=\"37\" rx=\"7\"/></g><rect x=\"7\" y=\"6\" width=\"36\" height=\"44\" rx=\"7\" fill=\"#EFEFED\"/><circle cx=\"15\" cy=\"14\" r=\"2\" fill=\"#A6A6A2\"/><circle cx=\"22\" cy=\"14\" r=\"2\" fill=\"#A6A6A2\"/><rect x=\"13\" y=\"22\" width=\"24\" height=\"8\" rx=\"4\" fill=\"#218FFF\"/><rect x=\"13\" y=\"35\" width=\"18\" height=\"3\" rx=\"1.5\" fill=\"#BDBDB8\"/><rect x=\"24\" y=\"20\" width=\"33\" height=\"37\" rx=\"7\" fill=\"#202020\"/><circle cx=\"40.5\" cy=\"33\" r=\"6\" fill=\"#4AA8FF\"/><rect x=\"30\" y=\"44\" width=\"10\" height=\"6\" rx=\"3\" fill=\"#F6F6F4\"/><rect x=\"43\" y=\"44\" width=\"8\" height=\"6\" rx=\"3\" fill=\"#9ED6FF\"/>",
  "systems": "<g stroke=\"white\" stroke-width=\"7\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"4\" width=\"43\" height=\"28\" rx=\"8\" fill=\"#9147fa\"/><circle cx=\"16\" cy=\"47\" r=\"12\" fill=\"#32c9e3\"/><rect x=\"33\" y=\"36\" width=\"22\" height=\"24\" rx=\"7\" fill=\"#ffd94d\"/></g><path d=\"m17 16 20 7\" stroke=\"white\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"47\" r=\"4\" fill=\"white\"/><path d=\"m40 48 4 4 5-7\" fill=\"none\" stroke=\"white\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>",
  "motion": "<rect x=\"6\" y=\"2\" width=\"50\" height=\"59\" rx=\"10\" fill=\"#f0e6fb\" stroke=\"white\" stroke-width=\"7\"/><path d=\"M15 13v37m13-38v38m13-38v38M13 23h36M13 37h36M13 50h36\" stroke=\"#ded2e9\" stroke-width=\"1.2\"/><path d=\"M14 51C14 26 29 10 49 10\" fill=\"none\" stroke=\"#8d2ae8\" stroke-width=\"4\"/><path d=\"M14 51V18M49 10H29\" fill=\"none\" stroke=\"#b673ef\" stroke-width=\"1.5\"/><circle cx=\"14\" cy=\"18\" r=\"3.7\" fill=\"#62d4ef\" stroke=\"white\" stroke-width=\"2\"/><circle cx=\"29\" cy=\"10\" r=\"3.7\" fill=\"#62d4ef\" stroke=\"white\" stroke-width=\"2\"/><rect x=\"10\" y=\"47\" width=\"7\" height=\"7\" rx=\"1.5\" fill=\"white\" stroke=\"#8d2ae8\" stroke-width=\"3\"/><rect x=\"46\" y=\"6\" width=\"7\" height=\"7\" rx=\"1.5\" fill=\"white\" stroke=\"#8d2ae8\" stroke-width=\"3\"/>",
  "components": "<g transform=\"rotate(-8 32 32)\"><rect x=\"5\" y=\"17\" width=\"54\" height=\"32\" rx=\"16\" fill=\"#32df54\" stroke=\"white\" stroke-width=\"7\"/><circle cx=\"42\" cy=\"33\" r=\"13\" fill=\"white\"/></g>",
  "colors": "<defs><linearGradient id=\"$id-a\" x2=\"0\" y2=\"1\"><stop stop-color=\"#ffb000\"/><stop offset=\"1\" stop-color=\"#ffe35c\"/></linearGradient><linearGradient id=\"$id-b\" x2=\"0\" y2=\"1\"><stop stop-color=\"#ff2377\"/><stop offset=\"1\" stop-color=\"#e78ef5\"/></linearGradient><linearGradient id=\"$id-c\"><stop stop-color=\"#9a8bff\"/><stop offset=\"1\" stop-color=\"#4c28ff\"/></linearGradient></defs><g transform=\"translate(1 -2)\" stroke=\"white\" stroke-width=\"6\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5\" width=\"19\" height=\"53\" rx=\"5\" fill=\"url(#$id-a)\"/><rect x=\"8\" y=\"5\" width=\"19\" height=\"53\" rx=\"5\" transform=\"rotate(35 18 50)\" fill=\"url(#$id-b)\"/><rect x=\"8\" y=\"5\" width=\"19\" height=\"53\" rx=\"5\" transform=\"rotate(70 18 50)\" fill=\"url(#$id-c)\"/></g><circle cx=\"19\" cy=\"49\" r=\"3\" fill=\"white\"/>",
  "type": "<text x=\"4\" y=\"46\" font-family=\"Arial,Helvetica,sans-serif\" font-size=\"43\" font-weight=\"700\" letter-spacing=\"-4\" fill=\"#3bda72\" stroke=\"white\" stroke-width=\"5\" paint-order=\"stroke\">Aa</text>",
  "spacing": "<g transform=\"rotate(-30 32 32)\"><rect x=\"6\" y=\"20\" width=\"52\" height=\"24\" rx=\"6\" fill=\"#FFCF3D\" stroke=\"white\" stroke-width=\"7.5\" paint-order=\"stroke fill\"/><path d=\"M16 21v10m8-10v6m8-6v10m8-10v6m8-6v10\" fill=\"none\" stroke=\"#C18112\" stroke-width=\"2.5\" stroke-linecap=\"round\"/></g>",
  "icons": "<path d=\"M14 17C4 9-1 25 7 33L23 47 37 31C45 22 32 11 25 20L21 24Z\" fill=\"#f38bb3\" stroke=\"white\" stroke-width=\"5\" stroke-linejoin=\"round\"/><path d=\"M32 7 36 17 47 19 38 26 40 37 30 31 21 37 23 26 15 18 26 17Z\" fill=\"#ffd95a\" stroke=\"white\" stroke-width=\"4\" stroke-linejoin=\"round\"/><path d=\"m41 34 4 8 9 1-7 6 2 10-8-5-8 4 2-9-7-6 10-1Z\" fill=\"#73c9ee\" stroke=\"white\" stroke-width=\"4\" stroke-linejoin=\"round\"/>",
  "effects": "<path d=\"M31 6C21 13 13 24 16 35S26 52 37 52 55 42 53 32 40 13 31 6Z\" fill=\"#ffdc77\" stroke=\"white\" stroke-width=\"6\"/><path d=\"M20 9C8 17 1 30 8 42S28 53 31 41 26 18 20 9Z\" fill=\"#f393b0\" fill-opacity=\".8\" stroke=\"white\" stroke-width=\"5\"/><path d=\"M41 21C30 28 26 43 34 53S53 56 57 45 48 26 41 21Z\" fill=\"#a9cffa\" fill-opacity=\".8\" stroke=\"white\" stroke-width=\"5\"/>",
  "states": "<rect x=\"10\" y=\"12\" width=\"43\" height=\"42\" rx=\"10\" fill=\"#ab75ed\" stroke=\"white\" stroke-width=\"7\"/><path d=\"m21 33 8 8 14-17\" fill=\"none\" stroke=\"white\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
  "chatgpt": "<svg x=\"0\" y=\"0\" width=\"64\" height=\"64\" viewBox=\"1.5 1.5 21 21\"><title>Codex</title><path d=\"M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388zm3.482 10.565a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z\" fill=\"white\" stroke=\"white\" stroke-width=\"2.25\" stroke-linejoin=\"round\"></path><path d=\"M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388zm3.482 10.565a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z\" fill=\"url(#$id-codex)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"$id-codex\" x1=\"12\" x2=\"12\" y1=\"3\" y2=\"21\"><stop stop-color=\"#B1A7FF\"></stop><stop offset=\".5\" stop-color=\"#7A9DFF\"></stop><stop offset=\"1\" stop-color=\"#3941FF\"></stop></linearGradient></defs></svg>",
  "claude": "<svg x=\"0\" y=\"0\" width=\"64\" height=\"64\" viewBox=\"-1.5 -1.5 27 27\"><title>Claude</title> <path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /> <path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\" /></svg>",
  "cursor": "<svg x=\"0\" y=\"0\" width=\"64\" height=\"64\" viewBox=\"-1.5 -1.5 27 27\" fill=\"currentColor\" fill-rule=\"evenodd\"><title>Cursor</title> <path d=\"M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /> <path d=\"M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z\" /></svg>",
  "grok": "<svg x=\"0\" y=\"0\" width=\"64\" height=\"64\" viewBox=\"-9.375 -9.375 168.75 168.75\" fill=\"none\"><title>Grok Bot</title> <circle cx=\"75\" cy=\"75\" r=\"75\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"18.75\" /> <circle cx=\"75\" cy=\"75\" r=\"75\" fill=\"#000\" /> <path d=\"M76 33C81 31 87 33 90 39L99 56C102 61 99 67 95 69C90 72 85 70 82 65L71 45C68 40 71 35 76 33Z\" fill=\"#fff\" /> <path d=\"M111 20C115 18 119 21 122 25C128 33 132 43 133 49C134 54 131 58 127 57C124 57 122 54 121 51L109 29C107 25 108 22 111 20Z\" fill=\"#fff\" /></svg>"
};
  const groups = [
    [['ChatGPT','chatgpt',9],['Claude','claude',10],['Cursor','cursor',-9],['Grok','grok',-10]],
    [['视觉语言','languages',7],['主题','themes',-9],['设计系统','systems',8]],
    [['交互动效','motion',-8],['组件','components',-8],['配色','colors',-8],
     ['字体','type',8],['间距','spacing',-13],['图标','icons',-8],
     ['视觉特效','effects',8],['交互状态','states',-9]]
  ];
  const segmenter = typeof Intl.Segmenter==='function' && new Intl.Segmenter('zh',{granularity:'grapheme'});
  const split = text => segmenter ? Array.from(segmenter.segment(text),part=>part.segment) : Array.from(text);
  const duration = {duration:200,easing:'cubic-bezier(.19,1,.22,1)'};

  // Match the longest ordered subsequence first, then pair remaining repeated glyphs by distance.
  function match(old,chars){
    const m=old.length,n=chars.length;
    const table=Array.from({length:m+1},()=>new Uint16Array(n+1));
    const same=(i,j)=>old[i].textContent===chars[j];
    for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--){
      table[i][j]=same(i,j)?1+table[i+1][j+1]:Math.max(table[i+1][j],table[i][j+1]);
    }
    const kept=new Map(),used=new Set();
    for(let i=0,j=0;i<m&&j<n;){
      if(same(i,j)){kept.set(j++,old[i]);used.add(old[i++])}
      else if(table[i+1][j]>table[i][j+1])i++;
      else j++;
    }
    chars.forEach((char,j)=>{
      if(kept.has(j))return;
      let best=-1;
      old.forEach((node,i)=>{
        if(!used.has(node)&&same(i,j)&&(best===-1||Math.abs(i-j)<Math.abs(best-j)))best=i;
      });
      if(best>=0){kept.set(j,old[best]);used.add(old[best])}
    });
    return kept;
  }

  function mount(root){
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const live=root.querySelector('.morph-live');
    const slots=[...root.querySelectorAll('button')];
    const index=[0,0,0];
    const abort=new AbortController();
    const signal=abort.signal;
    const parts=slots.map((button,k)=>{
      const choices=groups[k];
      let letters=[],icon=null,raf=0,width=0,target=0,speed=0,last=0;
      const words=document.createElement('span'),art=document.createElement('span');
      words.className='morph-word';art.className='morph-art';
      words.ariaHidden=art.ariaHidden='true';
      button.replaceChildren(art,words);

      function spring(now){
        const step=Math.min((now-last)/1000,1/30)/4;
        last=now;
        for(let i=0;i<4;i++){
          speed+=((target-width)*600-speed*34)*step;
          width+=speed*step;
        }
        if(Math.abs(width-target)<.02&&Math.abs(speed)<.05){
          width=target;speed=raf=0;
        }else raf=requestAnimationFrame(spring);
        button.style.width=width+'px';
      }
      function measure(animate=false){
        const font=parseFloat(getComputedStyle(button).fontSize);
        target=words.getBoundingClientRect().width+font*90.89/48;
        if(!animate||!width||motion.matches){
          cancelAnimationFrame(raf);raf=speed=0;width=target;
          button.style.width=button.getClientRects().length?width+'px':'';
        }else if(!raf){
          last=performance.now();raf=requestAnimationFrame(spring);
        }
      }
      function clearExits(){
        button.querySelectorAll('.leaving').forEach(node=>node.remove());
      }
      function leave(node,frames,ms){
        node.classList.add('leaving');
        node.animate(frames,{...duration,duration:ms}).onfinish=()=>node.remove();
      }
      function change(next,dir=1,initial=false){
        const animate=!initial&&!motion.matches;
        index[k]=(next+choices.length)%choices.length;
        const [word,key,angle]=choices[index[k]];
        const following=choices[(index[k]+1)%choices.length][0];
        button.setAttribute('aria-label',word+'，点击切换为'+following);
        clearExits();
        const origin=words.getBoundingClientRect().left;
        const prior=new Map(letters.map(node=>[node,{
          x:node.getBoundingClientRect().left-origin,
          opacity:getComputedStyle(node).opacity
        }]));
        const chars=split(word),kept=match(letters,chars);
        letters.forEach(node=>node.getAnimations().forEach(a=>a.cancel()));
        letters=chars.map((ch,i)=>{
          if(kept.has(i))return kept.get(i);
          const node=document.createElement('span');
          node.textContent=ch;return node;
        });
        words.replaceChildren(...letters);
        const positions=letters.map(node=>node.getBoundingClientRect().left-origin);
        function nearest(x,fromOld){
          let dist=Infinity,point=x*.75;
          kept.forEach((node,j)=>{
            const before=prior.get(node).x,after=positions[j];
            const delta=Math.abs(x-(fromOld?before:after));
            if(delta<dist){dist=delta;point=fromOld?after:before}
          });
          return point;
        }
        if(animate){
          letters.forEach((node,i)=>{
            const prev=prior.get(node);
            const dx=(prev?.x??nearest(positions[i],false))-positions[i];
            node.animate([{transform:'translateX('+dx+'px) scale('+(prev?1:.95)+')',opacity:prev?.opacity??0},
              {transform:'none',opacity:1}],duration);
          });
          prior.forEach(({x,opacity},node)=>{
            if(letters.includes(node))return;
            node.style.cssText='position:absolute;top:0;left:'+x+'px';
            words.append(node);
            leave(node,[{opacity},{opacity:0,transform:'translateX('+(nearest(x,true)-x)+'px) scale(.95)'}],200);
          });
        }
        if(icon){
          const style=getComputedStyle(icon);
          const before={transform:style.transform,opacity:style.opacity};
          icon.getAnimations().forEach(a=>a.cancel());
          if(animate)leave(icon,[before,{transform:icon.style.transform+' rotate('+(dir*5)+'deg) scale(.4)',opacity:0}],140);
          else icon.remove();
        }
        icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
        icon.setAttribute('viewBox','0 0 64 64');
        const uid='sticker'+crypto.getRandomValues(new Uint32Array(1))[0];
        icon.innerHTML=drawings[key].replaceAll('$id',uid);
        const pose=(a,s)=>'translateX('+(key==='colors'?12.5:0)+'%) rotate('+a+'deg) scale('+s+')';
        icon.style.transform=pose(angle,1);
        art.append(icon);
        if(animate)icon.animate([
          {transform:pose(angle-dir*16,.4),opacity:0},
          {transform:pose(angle+dir*5,1.1),opacity:1,offset:.66},
          {transform:pose(angle,1),opacity:1}
        ],{duration:300,easing:'ease-out'});
        measure(animate);
        if(!initial){
          const [ai,language,motion]=groups.map((group,i)=>group[index[i]][0]);
          live.textContent='和 '+ai+' 一起，换一套'+language+'，重新设计'+motion+'。';
        }
      }
      button.addEventListener('click',()=>change(index[k]+1),{signal});
      button.addEventListener('keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        const prev=['ArrowLeft','ArrowUp'].includes(e.key);
        if(prev||['ArrowRight','ArrowDown','Home','End'].includes(e.key)){
          e.preventDefault();
          const to=e.key==='Home'?0:e.key==='End'?choices.length-1:index[k]+(prev?-1:1);
          change(to,prev||e.key==='Home'?-1:1);
        }
      },{signal});
      change(0,1,true);
      return {
        resize:()=>measure(),
        stop(){clearExits();button.getAnimations({subtree:true}).forEach(a=>a.cancel());measure()}
      };
    });
    const resize=()=>{if(!signal.aborted)parts.forEach(part=>part.resize())};
    const observer=new ResizeObserver(resize);
    observer.observe(root);
    document.fonts.ready.then(resize);
    motion.addEventListener('change',()=>parts.forEach(part=>part.stop()),{signal});
    return ()=>{
      if(signal.aborted)return;
      abort.abort();observer.disconnect();
      parts.forEach((part,i)=>{
        part.stop();slots[i].removeAttribute('aria-label');slots[i].style.width='';
        slots[i].textContent=groups[i][0][0];
      });
      live.textContent='';
    };
  }
  document.querySelectorAll('.morph-demo').forEach(mount);
})();
