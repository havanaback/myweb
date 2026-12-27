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
  // Original paper friction, crease and landing, rendered at 44.1 kHz with peak normalization.
  const paper = new Audio('audio/PageRustle.wav');
  paper.preload = 'auto';
  paper.volume = 1;
  const test=document.getElementById('paper-test');
  const retry=document.createElement('button');
  retry.id='paper-retry';
  retry.hidden=true;
  document.body.append(retry);
  test.onclick=retry.onclick=()=>turnPage(true);
  paper.onplaying=()=>{
    retry.hidden=true;
    test.classList.add('playing');
  };
  paper.onpause=()=>test.classList.remove('playing');
  let lastTurn = -Infinity, frame = 0;
  function turnPage(manual=false, back=false){
    const now = performance.now();
    if(document.hidden || (!manual && (!retry.hidden || !paper.paused || now-lastTurn<650)))return;
    lastTurn = now;
    if(paper.error)paper.load();
    paper.currentTime = 0;
    paper.preservesPitch = false;
    paper.playbackRate = manual ? 1 : (back ? .91 : 1) + Math.random() * .08;
    paper.play().catch(error=>{
      if(error.name==='AbortError')return;
      retry.textContent=error.name==='NotAllowedError'?'点击开启翻页声':'翻页声加载失败，点击重试';
      retry.hidden=false;
    });
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)paper.pause();
  });
  window.addEventListener('pagehide',()=>paper.pause());
  const chapters=[...document.querySelectorAll('#home,#desktop,.page>section,#portfolio,#lookbook,#faces,#messages')];
  let current,priorY=scrollY,anchor=scrollY;
  function measure(){
    const line=innerHeight*.46;
    let next=chapters[0];
    for(const section of chapters){
      if(section.closest('dialog'))continue;
      if(section.getBoundingClientRect().top>line)break;
      next=section;
    }
    if(current && priorY!==scrollY && (current!==next || Math.abs(scrollY-anchor)>=innerHeight*.60)
        && !document.querySelector('dialog[open]')){
      anchor=scrollY;
      turnPage(false, scrollY < priorY);
    }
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
