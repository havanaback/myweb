(() => {
  if (!window.AudioContext) return;
  const intensity = document.querySelector('#rain-size');
  let context, master, timer, inView = true;

  // Two independent rain beds, with sparse, short impacts on wet ground.
  function createRain() {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    const rate = context.sampleRate;
    const buffer = context.createBuffer(2, rate * 11, rate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = buffer.getChannelData(channel);
      let slow = 0, fast = 0;
      for (let i = 0; i < samples.length; i++) {
        const noise = Math.random()*2-1;
        slow += .035*(noise-slow);
        fast += .32*(noise-fast);
        samples[i] = slow*.64 + fast*.21 + noise*.024;
      }
      for (let j = 0; j < 1800; j++) {
        const start = Math.floor(Math.random()*samples.length);
        const decay = rate*(.004+Math.random()*.016);
        const volume = .08 + .42*Math.random()**4;
        const frequency = (420+Math.random()*2600)*2*Math.PI/rate;
        let tap = 0;
        for (let i=0; i<decay*5; i++) {
          tap += .45*(Math.random()*2-1-tap);
          samples[(start+i)%samples.length] += volume*Math.exp(-i/decay)*
            (tap+.21*Math.sin(frequency*i*(1+.12*i/decay)));
        }
      }
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(master);
    source.start();
  }

  const hint = document.querySelector('#home small');
  const original = hint.textContent;
  const wet=()=>['auto','rain'].includes(intensity.dataset.mode);
  function status(){
    const blocked = wet() && intensity.valueAsNumber && context && context.state !== 'running';
    hint.textContent = blocked ? '轻触页面开启雨声 · 轻触屏幕让小人散步' : original;
  }
  function sync(){
    clearTimeout(timer);
    const amount = wet() && inView && !document.hidden ? intensity.valueAsNumber/100 : 0;
    if (!context && amount) {
      createRain();
      context.onstatechange = status;
    }
    if (!context) return;
    if (amount && context.state !== 'running') context.resume().then(status,status);
    master.gain.setTargetAtTime(.22*Math.sqrt(amount),context.currentTime,.11);
    if (!amount) timer=setTimeout(()=>context.suspend(),650);
    status();
  }
  let unlocked=false;
  function unlock(){
    if(unlocked && context?.state!=='interrupted')return;
    if (!context) createRain();
    context.resume().then(()=>{unlocked=true;sync()},status);
  }
  // Paper friction, a short crease and the softer landing of the loose edge.
  let paper, lastTurn=-Infinity, frame=0;
  function turnPage(back){
    const now=performance.now();
    if(!context || (!unlocked && context.state!=='running') || document.hidden || now-lastTurn<650)return;
    lastTurn=now;
    clearTimeout(timer);
    if(!paper){
      const rate=context.sampleRate;
      paper=context.createBuffer(1,Math.ceil(rate*.42),rate);
      const data=paper.getChannelData(0);
      let low=0,mid=0,body=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate,noise=Math.random()*2-1;
        low+=.06*(noise-low);
        mid+=(.25+.27*Math.sin(t*7))*(noise-mid);
        body+=.018*(low-body);
        const rub=Math.exp(-(((t-.13)/.079)**2))*(.76+.17*Math.sin(142*t)+.07*Math.sin(411*t));
        const crease=Math.exp(-(((t-.218)/.014)**2));
        const land=Math.exp(-(((t-.282)/.044)**2));
        data[i]=Math.min(1,t*120)*((mid-low)*(.067*rub+.035*crease)+body*.47*land+low*.12*land);
      }
    }
    const play=()=>{
      if(document.hidden||performance.now()-now>450)return;
      const source=context.createBufferSource();
      source.buffer=paper;
      source.playbackRate.value=(back?.91:1)+Math.random()*.08;
      source.connect(context.destination);
      source.start();
    };
    if(context.state==='running')play();
    else context.resume().then(play,()=>{});
    if(!inView||!wet()||!intensity.valueAsNumber)timer=setTimeout(()=>context.suspend(),720);
  }
  const chapters=[...document.querySelectorAll('#home,#desktop,.page>section,#portfolio,#lookbook,#faces,#messages')];
  let current,priorY=scrollY;
  function measure(){
    const line=innerHeight*.46;
    let next=chapters[0];
    for(const section of chapters){
      if(section.closest('dialog'))continue;
      if(section.getBoundingClientRect().top>line)break;
      next=section;
    }
    if(current && current!==next && priorY!==scrollY && !document.querySelector('dialog[open]'))
      turnPage(scrollY<priorY);
    current=next;
    priorY=scrollY;
    frame=0;
  }
  measure();
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(measure)},{passive:true});
  for (const event of ['pointerdown','touchend','click','keydown'])
    window.addEventListener(event,unlock,{capture:true,passive:true});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  intensity.addEventListener('input',sync);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    sync();
  }).observe(document.querySelector('#home'));
  sync();
})();
