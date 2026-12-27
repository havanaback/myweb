(() => {
  const works = [
    ['golf.png','海岛高尔夫派对','https://www.taptap.cn/app/1155864?os=pc'],
    ['squish.png','捏捏','https://squish-lab-56462.app.workbuddy.host/?sharecode=HMAE6ALKVO'],
    ['windward.png','风屿图志','https://windward-atlas.app.workbuddy.host/?sharecode=3RUTD3DAK6'],
    ['gallery.png','悬挂画廊','gallery','点选画框，翻看画作'],
    ['sim.svg','诈骗模拟器','https://github.com/havanaback/myanmar-scam-simulator'],
    ['lookbook.png','3D 人物轮播','lookbook','左右拖动，或切换 RING / GRID'],
    ['diary.jpg','白手起家日记','https://www.taptap.cn/app/1133142?os=pc'],
    ['retro.png','复古电脑','retro','轻点屏幕换色，拖远电脑拔掉电源'],
    ['game-thought.png','思考粒子','game-thought','拖动模型旋转，点击播放键重播'],
    ['inkcat.png','Sprout 桌宠','https://github.com/havanaback/Sprout'],
    ['kacha.png','咔嚓','https://github.com/havanaback/KaCha'],
    ['light-front.jpg','光之战线','https://www.taptap.cn/app/896471?os=pc']
  ];
  const section=document.querySelector('#portfolio'),ring=section.querySelector('.work-ring');
  const center=section.querySelector('.work-center'),opening=section.querySelector('.work-opening');
  const modal=document.querySelector('#work-preview'),stage=modal.querySelector('.preview-stage');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cards=works.map(([file,title,target,tip])=>{
    const card=document.createElement(tip?'button':'a');
    const thumb=new Image();
    thumb.alt=title;
    thumb.loading='lazy';
    thumb.src='portfolio/'+file;
    if(file==='inkcat.png'||file==='kacha.png'){
      card.className=file==='inkcat.png'?'software sprout':'software kacha';
      const art=document.createElement('span'),label=document.createElement('strong');
      art.append(thumb);
      if(file==='kacha.png'){
        const outlet=document.createElement('b');
        outlet.className='paper-out';
        outlet.setAttribute('aria-hidden','true');
        for(let n=0;n<8;n++){
          const strip=document.createElement('b');
          strip.style.setProperty('--tilt',(n-3.5)*4+'deg');
          strip.style.setProperty('--delay',(n*3%8)*.025+'s');
          outlet.append(strip);
        }
        art.append(outlet);
      }
      label.textContent=title;
      card.append(art,label);
    }else card.append(thumb);
    card.dataset.label=title+(tip?' · 体验':' ↗');
    if(tip){
      card.type='button';
      card.setAttribute('aria-label',title);
      card.setAttribute('aria-haspopup','dialog');
      card.onclick=()=>preview(target,card);
    }else{
      card.href=target;
      card.target='_blank';
      card.rel='noopener noreferrer';
      card.setAttribute('aria-label',title+'（新窗口打开）');
    }
    ring.append(card);
    return card;
  });
  // Stage coordinates in percent. Each step represents 5% of the pinned scroll.
  const paths=[
    [4,-8,[140,57],[110,56],[74,55],[39,53],[14,51],[10,51]],
    [3,9,[-41,44],[-8,48],[33,52],[65,54],[85,53],[90,52]],
    [6,7,[11,98],[18,98],[30,98],[61,91],[91,82],[77,52],[61,30],[38,25],[26,22],[21,23]],
    [7,-6,[8,94],[12,96],[21,101],[46,100],[70,92],[86,65],[88,44],[84,27],[80,23]],
    [9,8,[7,11],[6,22],[3,49],[11,73],[26,88],[45,94],[48,89],[39,84],[35,81]],
    [9,6,[17,-1],[24,-3],[42,-10],[68,-3],[88,12],[99,34],[91,56],[86,67],[83,70]],
    [8,8,[-10,71],[-2,77],[17,92],[48,95],[72,86],[88,64],[83,47],[76,37],[68,35]],
    [11,-7,[109,38],[98,20],[68,11],[35,15],[12,34],[12,57],[18,70]],
    [10,-5,[-6,72],[26,98],[54,95],[80,84],[85,62],[84,48],[71,58],[66,71],[65,79]],
    [8,-6,[116,74],[92,92],[55,96],[19,71],[12,38],[23,17],[48,14],[67,19]],
    [9,5,[-14,17],[7,44],[32,74],[63,94],[90,77],[94,48],[87,36]],
    [6,-6,[97,100],[88,85],[69,67],[54,40],[44,24],[46,16],[50,15]],
    [6,-7,[95,83],[103,73],[108,58],[103,35],[83,22],[60,19],[37,28],[30,34],[28,38]],
    [9,6,[-6,72],[3,80],[26,98],[54,95],[80,84],[85,62],[84,48],[72,45]],
    [9,-6,[99,18],[100,21],[105,35],[101,55],[91,76],[71,88],[58,73],[50,60]]
  ];
  const chips=['✦　游戏设计','✳　交互开发','✎　故事创作'].map(text=>{
    const tag=document.createElement('span');
    tag.className='work-tag';tag.textContent=text;ring.append(tag);return tag;
  });
  const layers=cards.concat(chips);
  const desktop=[[10,40],[90,40],[23,18],[77,18],[41,82],[77,82],[59,82],[23,82],[10,66],[59,18],[90,66],[41,18]];
  const mobile=[[16,32],[84,32],[17,12],[83,12],[50,88],[83,88],[50,12],[17,88],[84,68],[16,68],[84,50],[16,50]];
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>v*v*(3-2*v);
  function sample(points,t){
    const i=Math.floor(t),f=t-i;
    const at=k=>points[Math.max(0,Math.min(points.length-1,k))];
    return [0,1].map(axis=>{
      const a=at(i-1)[axis],b=at(i)[axis],c=at(i+1)[axis],d=at(i+2)[axis];
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
    });
  }
  const mark=center.querySelector('img');
  function render(){
    const bounds=section.getBoundingClientRect(),stage=section.firstElementChild;
    if(bounds.bottom<0||bounds.top>innerHeight)return;
    const t=reduced.matches?18:20*clamp(-bounds.top/Math.max(1,bounds.height-stage.offsetHeight));
    const compact=stage.clientWidth<720;
    opening.style.opacity=1-ease(clamp((t-3.4)/1.5));
    opening.style.setProperty('--sweep',clamp(t/3.25)*200+'%');
    const drop=ease(clamp((t-3)/4.6)),grow=ease(clamp((t-3.5)/6));
    center.style.top=(30+20*drop)+'%';
    mark.style.transform='rotate('+(-105*(1-grow))+'deg) scale('+(.068+.932*grow)+')';
    mark.style.borderRadius=(50-26*grow)+'%';
    mark.style.filter='brightness('+grow+')';
    const reveal=ease(clamp((t-8)/3));
    mark.style.opacity=1-reveal;
    center.style.setProperty('--caption',reveal);
    center.style.setProperty('--draw',1400*(1-ease(clamp((t-9)/4))));
    layers.forEach((el,i)=>{
      const [start,angle,...points]=paths[i];
      const u=Math.max(0,Math.min(points.length-1,t-start));
      let [x,y]=sample(points,u);
      const settle=ease(clamp((u/(points.length-1)-.62)/.38));
      const target=(compact?mobile:desktop)[i];
      if(target){
        x+=(target[0]-x)*settle;
        y+=(target[1]-y)*settle;
      }
      const visible=clamp((t-start)*1.4);
      el.style.left=x+'%';el.style.top=y+'%';
      el.style.transform='translate(-50%,-50%) rotate('+(angle+26*(1-settle)*Math.cos(u*.65+i))+'deg)';
      el.style.opacity=visible;
      if(i<cards.length)el.inert=visible<.65;
    });
  }
  let frame;
  function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
  reduced.addEventListener('change',queue);
  new IntersectionObserver(queue).observe(section);
  render();

  // Reuse the live carousel and restore its original location after closing.
  const lookbook=document.getElementById('lookbook');
  const home=document.createComment('lookbook');
  lookbook.before(home);
  let active;
  function preview(id,trigger){
    if(active)return;
    const [,title,,tip]=works.find(item=>item[2]===id);
    active=document.getElementById(id);
    if(active===lookbook)stage.append(active);
    active.hidden=false;
    modal.querySelector('#work-name').textContent=title;
    modal.querySelector('#work-tip').textContent=tip;
    modal.showModal();
    stage.scrollTop=0;
    if(!reduced.matches){
      const from=trigger.getBoundingClientRect(),to=modal.getBoundingClientRect();
      const x=from.left+from.width/2-to.left-to.width/2;
      const y=from.top+from.height/2-to.top-to.height/2;
      modal.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px) scale(.3)'},{opacity:1,transform:'none'}],
        {duration:390,easing:'cubic-bezier(.18,.8,.21,1)'});
    }
  }
  modal.querySelector('.preview-bar button').onclick=()=>modal.close();
  modal.onclick=e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  };
  modal.onclose=()=>{
    if(active===lookbook)home.after(active);
    else active.hidden=true;
    active=null;
  };
  document.querySelectorAll('#quick-menu a').forEach(link=>{
    const id=link.hash.slice(1);
    if(!stage.contains(document.getElementById(id)))return;
    link.addEventListener('click',e=>{
      e.preventDefault();
      document.querySelector('#quick-menu').hidePopover();
      preview(id,document.querySelector('#weather'));
    });
  });
})();

