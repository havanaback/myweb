(() => {
  const q=s=>document.querySelector(s);
  const base='https://api.github.com/repos/havanaback/myweb';
  async function github(path){
    const response=await fetch(base+path,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error(response.status);
    return response.json();
  }
  const count=q('.repo-star span');
  // Last verified public count, replaced with a live value when the API responds.
  count.textContent='1';
  count.title='最近一次核对的星标数';
  try{count.textContent=localStorage.getItem('myweb.starCount')||count.textContent}catch{}
  github('').then(repo=>{
    if(Number.isInteger(repo.stargazers_count)){
      count.textContent=repo.stargazers_count;
      count.title='GitHub 星标数';
      try{localStorage.setItem('myweb.starCount',count.textContent)}catch{}
    }
  }).catch(()=>{});
  const dialog=q('#feedback'),form=dialog.querySelector('form');
  q('#write-note').onclick=()=>dialog.showModal();
  form.querySelector('a').onclick=()=>dialog.close();
  form.querySelector('button').onclick=()=>dialog.close();
  for(const el of [form.querySelector('input'),form.elements.body]){
    el.oninput=()=>el.setCustomValidity(el.value.trim()?'':'请填写内容');
  }
  form.onsubmit=e=>{
    const topic=form.querySelector('input').value.trim();
    if(!topic||!form.elements.body.value.trim()){e.preventDefault();return}
    form.elements.title.value='[留言] '+topic;
  };
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  const notes=q('.notes');
  async function messages(){
    try{
      const list=await github('/issues?state=open&per_page=60');
      const items=list.filter(item=>!item.pull_request&&item.title.startsWith('[留言] ')&&Number.isInteger(item.number));
      if(!items.length){notes.textContent='还没有公开留言，欢迎写下第一条。';return}
      const row=document.createElement('div');
      items.forEach((item,i)=>{
        const link=document.createElement('a');
        link.href='https://github.com/havanaback/myweb/issues/'+item.number;
        link.target='_blank';link.rel='noopener noreferrer';
        link.textContent=item.title.slice(5,53)+' · @'+item.user.login;
        link.title=(item.body||'').slice(0,360);
        link.style.background=['#fde1e6','#d5ebff','#e1f3dc','#fce8bf','#e9dfff'][i%5];
        row.append(link);
      });
      notes.replaceChildren(row);
    }catch{notes.textContent='暂时读不到留言，可直接前往 GitHub 查看。'}
  }
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){observer.disconnect();messages()}
  },{rootMargin:'350px'});
  observer.observe(notes);
  window.addEventListener('focus',()=>{if(dialog.open)messages()});

  const studio=document.querySelector('#demo-faces');
  const grid=q('#faces .face-grid').cloneNode(true);
  grid.querySelector('#portrait').removeAttribute('id');
  grid.querySelector('.face-actions').remove();
  studio.append(grid);
  mountFaces(q('#faces'),false);
  mountFaces(studio,true);

  function mountFaces(root,demo){
  const q=s=>root.querySelector(s);
  const labels=['发型','嘴型','眼睛','发色','肤色','配饰','底色','脸型','眉毛','鼻子','衣服'];
  const palettes=[
    null,null,null,
    ['#30263a','#643d32','#975339','#c86a32','#e2ac52','#edcf99','#ad3a53','#8052a1','#414cb4','#83888f'],
    ['#ffe4d1','#f9c89e','#dda074','#bf7750','#96563c','#683925','#f0bc96'],
    null,['#bcdffa','#fbd4e0','#d4eac2','#ffdf94','#d8cafa','#fac1a2','#e2e4e5']
  ];
  palettes[10]=['#456ee6','#df5436','#2e8777','#392940','#e49f27','#a686e7','#fbe6cd','#6ba9d9'];
  const counts=[13,8,8,10,7,9,7,5,6,5,8],initial=[1,0,0,1,1,1,0,0,1,0,0];
  const controls=[
    [['刘海高度',-7,6],['头发宽度',-6,9]],
    [['嘴巴大小',-25,14],['嘴巴位置',-4,5],['嘴巴倾斜',-12,12]],
    [['眼睛大小',-25,30],['眼距',-5,4],['眼睛高度',-5,5]],
    [],[['腮红浓度',-23,48]],
    [['配饰大小',-12,12],['上下偏移',-6,6]],[],
    [['脸宽',-10,10],['下巴长度',-6,7],['耳朵大小',-25,25]],
    [['眉毛高度',-4,5],['眉毛倾斜',-20,20]],
    [['鼻子大小',-24,30],['鼻子位置',-4,4]],[]];
  const limits=controls.flat();
  const defaults=()=>Object.fromEntries(limits.map(([name])=>[name,0]));
  let tune=defaults(),custom={};
  const key='introduce.face.v1';
  let spec=initial.slice(),tab=7;
  if(!demo)try{
    const saved=JSON.parse(localStorage.getItem(key));
    const values=Array.isArray(saved)?saved.concat(initial.slice(7)):saved.parts;
    if(values.length===counts.length&&values.every((v,i)=>Number.isInteger(v)&&v>=0&&v<counts[i]))spec=values;
    for(const [name,min,max] of limits){
      const n=saved.tune?.[name];
      if(Number.isFinite(n)&&n>=min&&n<=max)tune[name]=n;
    }
    for(const i of [3,4,6,10])if(/^#[a-f0-9]{6}$/i.test(saved.custom?.[i]))custom[i]=saved.custom[i];
  }catch{}
  const shade=(i,n)=>custom[i]||palettes[i][n];
  function avatar([hair,mouth,eyes,h,s,extra,bg,face,brows,nose,shirt]){
    const color=shade(3,h),skin=shade(4,s),ink='#342338';
    const group=(shape,x,y,sx,sy=sx,dx=0,dy=0,angle=0)=>'<g transform="translate('+(x+dx)+' '+(y+dy)+') rotate('+angle+') scale('+sx+' '+sy+') translate('+(-x)+' '+(-y)+')">'+shape+'</g>';
    const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
    const path=(d,fill,stroke='none',width=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
    const line=(d,width=3,c=ink)=>path(d,'none',c,width);
    const lock=d=>path(d,color);
    const back=[
      '',lock('M31 131Q5 25 80 23Q154 16 141 137Q93 157 31 131Z'),
      circle(73,26,23,color),'',circle(34,72,30,color)+circle(121,62,26,color),
      lock('M26 130V72Q29 19 84 19Q145 20 138 130Z'),
      '',circle(43,39,21,color)+circle(117,39,21,color),
      lock('M39 52Q-9 66 25 151H53Z'),'',circle(79,61,54,color),
      lock('M47 46Q-8 100 16 161H68Z'),''
    ][hair];
    const fringe=[
      'M36 82Q29 22 89 23Q138 21 135 64L87 48L60 72L55 102Z',
      'M32 89Q28 13 87 20Q132 20 138 74Q106 66 93 42Q77 68 58 75L52 107Z',
      'M32 87Q23 25 85 28Q127 22 135 58Q90 62 71 48L51 99Z',
      'M37 85L21 51L45 55L33 19L64 32L81 9L94 30L131 21L125 43L144 57L66 58L54 90Z',
      'M29 82Q12 48 41 36Q51 7 78 23Q110 5 126 33Q155 48 133 69L111 54L98 66L87 55L59 67L51 97Z',
      'M32 80Q22 14 91 21Q136 22 139 66H107L101 53L99 66H59L53 104Z',
      'M32 81Q20 37 66 26Q116 9 132 54Q74 39 54 90Z',
      'M33 82Q29 19 93 22Q145 26 133 63Q110 62 91 43Q68 66 58 66L54 98Z',
      'M33 87Q13 3 114 29Q69 38 55 92Z',
      'M35 91Q14 55 44 34Q98 15 130 34L136 52L57 52L51 96Z',
      'M26 85Q15 3 99 13Q145 16 141 72L116 59L88 67L60 56L53 96Z',
      'M29 94Q13 18 87 18Q141 12 138 79Q114 45 84 47Q69 78 48 106Z',''
    ][hair];
    const smile=[
      path('M72 101Q99 111 125 98Q124 132 95 127Q72 124 72 101','#fff',ink,2)+line('M83 107L85 121M97 108V126M110 106L109 124',1,'#dfdae2'),
      line('M79 108Q96 125 117 104',4),
      path('M76 102Q93 109 117 99Q122 129 95 128Q76 127 76 102',ink)+path('M82 119Q99 111 111 123Q97 133 82 119','#f8758a'),
      circle(99,112,8,ink),line('M85 112H111',4),
      path('M86 108Q96 112 111 106Q113 127 101 127Q91 127 90 111','#f4768c')+line('M80 106Q95 115 116 104'),
      line('M84 106Q91 116 98 106Q106 115 113 104'),
      line('M85 117Q97 105 110 114')
    ][mouth];
    function eye(x,side){
      const dot=circle(x,82,6,ink)+circle(x+2,80,2,'white');
      return [dot,line('M'+(x-8)+' 84q8-12 16 0',4),circle(x,82,10,ink)+path('M'+x+' 74l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z','white'),
        side<0?dot:line('M90 83q7-6 14-2'),line('M'+(x-6)+' 82h12',4),
        circle(x,82,10,'white')+circle(x-3,83,5,ink),
        path('M'+x+' 90c-21-15-3-21 0-12 4-9 20-3 0 12','#d9335c'),
        line('M'+(x-6)+' 76l12 12m0-12-12 12')][eyes];
    }
    const accessory=['',line('M60 82H49M94 82H99M65 82a14 14 0 1 0 28 0a14 14 0 1 0-28 0M100 82a14 14 0 1 0 28 0a14 14 0 1 0-28 0',3,'#aa7315'),
      path('M56 73H135L130 88Q116 100 103 88L99 79L94 89Q78 101 63 87Z',ink),
      path('M50 40L41 14L64 26L78 5L89 26L111 13L105 40Z','#ffca38','#cc7e22',2),
      circle(42,108,6,'#fbb82c'),line('M43 48l14 11m-8-17 15 10',5,'#ffce4e'),
      path('M95 102Q88 91 73 102Q89 110 95 102Q101 109 119 102Q106 92 95 102',ink),
      line('M37 83V66Q66 3 124 50',6)+circle(40,89,16,ink)+circle(40,89,10,'#647af2'),
      path('M26 54L21 20L58 35ZM104 28L132 13L136 51Z',color)+path('M30 44L27 29L45 36Z','#ffaaa2')
    ][extra];
    const jaw=[ 'Q151 136 99 137Q46 142 39 87Z','C145 151 40 153 39 87Z','L132 119Q128 135 110 135L76 135Q42 132 39 87Z','Q136 125 102 141Q51 134 39 87Z','Q155 101 134 122Q119 141 85 136Q43 133 39 87Z'][face];
    const brow=['','M-7 0Q0-5 7-1','M-7-2L7 1','M-7 1Q-2-6 7 0','M-7 0H7','M-6 2L-1-2L7 0'][brows];
    const snout=[line('M98 86l4 7-6 1',2,'#9a554179'),circle(98,92,4,'#bf654e77'),line('M93 91q6 6 12 0',2,'#8c5046'),path('M99 85l7 10H95Z','#ba544859'),''][nose];
    const features=[-1,1].map(side=>{
      const cx=97+side*(17+tune['眼距']),size=1+tune['眼睛大小']/100;
      return group(eye(97,side),97,82,size,size,cx-97,tune['眼睛高度'])+
        group(brow?line(brow,brows===4?4:2.4,color):'',0,0,-side,1,cx,68+tune['眉毛高度'],side*tune['眉毛倾斜']);
    }).join('');
    const blush='<g opacity="'+((23+tune['腮红浓度'])/100)+'">'+circle(68,99,8,'#ff6a78')+circle(127,97,7,'#ff6a78')+'</g>';
    const head=path('M39 87Q34 31 87 31Q132 29 135 87'+jaw,skin);
    const ear=group(circle(44,92,14,skin)+line('M38 92q3-8 10 1',2,'#ad584e88'),44,92,1+tune['耳朵大小']/100);
    const front=group(lock(fringe),83,40,1+tune['头发宽度']/100,1,0,tune['刘海高度']);
    const lips=group(smile,98,112,1+tune['嘴巴大小']/100,1,0,tune['嘴巴位置'],tune['嘴巴倾斜']);
    const noseSize=1+tune['鼻子大小']/100;
    const detail=group(snout,99,91,noseSize,noseSize,0,tune['鼻子位置']);
    const gear=group(accessory,90,80,1+tune['配饰大小']/100,1,0,tune['上下偏移']);
    return '<svg viewBox="0 0 160 160" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
      circle(80,80,80,shade(6,bg))+back+path('M21 168Q37 129 76 129Q111 128 137 168',shade(10,shirt))+
      path('M61 110L61 140Q78 151 91 138V112Z',skin)+
      group(head+front+ear+blush+features+detail+lips+gear,88,64,1+tune['脸宽']/100,1+tune['下巴长度']/100)+'</svg>';
  }
  const info=q('output'),portrait=q('.portrait'),options=q('.face-options');
  const panel=document.createElement('div');panel.className='fine-tune';options.before(panel);
  function tactile(button){
    const face=document.createElement('span'),label=document.createElement('span');
    face.className='tactile-face';label.className='tactile-label';label.textContent=button.textContent;
    button.classList.add('tactile-push');face.append(label);button.replaceChildren(face);
  }
  function paint(){
    portrait.innerHTML=avatar(spec);info.textContent='';
  }
  function choices(){
    options.replaceChildren();
    for(let i=0;i<counts[tab];i++){
      const b=document.createElement('button'),trial=spec.slice();trial[tab]=i;
      b.setAttribute('aria-label',labels[tab]+' '+(i+1));b.setAttribute('aria-pressed',!custom[tab]&&spec[tab]===i);
      if(palettes[tab])b.style.background=palettes[tab][i];else b.innerHTML=avatar(trial);
      b.onclick=()=>{spec[tab]=i;delete custom[tab];render();if(!demo)options.children[i].focus({preventScroll:true})};options.append(b);
    }
  }
  function render(){
    paint();choices();
    [...q('.face-tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
    panel.replaceChildren();
    for(const [name,min,max] of controls[tab]){
      const label=document.createElement('label'),input=document.createElement('input'),value=document.createElement('span');
      input.type='range';input.min=min;input.max=max;input.value=tune[name];value.textContent=input.value;
      input.setAttribute('aria-label',name);
      input.oninput=()=>{tune[name]=input.valueAsNumber;value.textContent=input.value;paint()};
      input.onchange=choices;
      label.append(name,input,value);panel.append(label);
    }
    if(palettes[tab]){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='color';input.value=shade(tab,spec[tab]);
      input.oninput=()=>{custom[tab]=input.value;paint();choices()};
      label.append('自定义'+labels[tab],input);panel.append(label);
    }
  }
  labels.forEach((name,i)=>{
    const b=document.createElement('button');b.textContent=name;tactile(b);
    b.onclick=()=>{tab=i;render()};q('.face-tabs').append(b);
  });
  if(demo){
    root.resetDemo=()=>{spec=initial.slice();tab=7;render()};
    root.resetDemo();
    return;
  }
  const actions=root.querySelectorAll('.face-actions button');
  actions.forEach(tactile);
  const [random,reset,save]=actions;
  random.onclick=()=>{
    spec=counts.map(n=>Math.floor(Math.random()*n));custom={};
    for(const [name,min,max] of limits)tune[name]=Math.round((min+Math.random()*(max-min))*.7);
    render();
  };
  reset.onclick=()=>{spec=initial.slice();tune=defaults();custom={};render()};
  save.onclick=async()=>{
    const svg=portrait.querySelector('svg');
    if(!svg)return;
    save.disabled=true;
    try{
      const clone=svg.cloneNode(true);
      clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
      clone.setAttribute('width','1024');
      clone.setAttribute('height','1024');
      const svgUrl=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'}));
      const image=new Image();
      try{
        await new Promise((resolve,reject)=>{
          image.onload=resolve;
          image.onerror=()=>reject(Error('svg load failed'));
          image.src=svgUrl;
        });
      }finally{URL.revokeObjectURL(svgUrl)}
      const canvas=document.createElement('canvas');
      canvas.width=1024;canvas.height=1024;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=shade(6,spec[6]);
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw Error('png encode failed');
      const now=new Date(),pad=n=>String(n).padStart(2,'0');
      const name='face-'+now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+'-'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds())+'.png';
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
      try{localStorage.setItem(key,JSON.stringify({parts:spec,tune,custom}))}catch{}
      info.textContent='已保存图片到本机';
    }catch{
      info.textContent='图片保存失败，请重试';
    }finally{
      save.disabled=false;
    }
  };
  render();
  }
})();
