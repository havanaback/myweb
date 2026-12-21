(() => {
  const works = [
    ['golf.png','3D 迷你高尔夫'],
    ['squish.png','捏捏'],
    ['windward.png','Windward'],
    ['retro.png','复古电脑'],
    ['sim.svg','诈骗模拟器'],
    ['gallery.png','悬挂画廊'],
    ['diary.jpg','白手起家日记'],
    ['game-thought.png','思考粒子'],
    ['lookbook.png','穿搭轮播']
  ];
  const section = document.querySelector('#portfolio');
  const ring = section.querySelector('.work-ring');
  const hint = section.querySelector('span');
  const toggle = section.querySelector('button');
  const modal = document.querySelector('#work-preview');
  const image = modal.querySelector('img');
  const [prev,next,close] = modal.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, revision = 0, animation;
  const cards = works.map(([file,title], i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.style.setProperty('--angle', i * 360 / works.length + 'deg');
    card.setAttribute('aria-haspopup','dialog');
    const thumb = new Image();
    thumb.alt = title;
    thumb.loading = 'lazy';
    thumb.src = 'portfolio/' + file;
    card.append(thumb);
    ring.append(card);
    card.onclick = () => show(i);
    card.onmouseenter = card.onfocus = () => hint.textContent = title;
    card.onmouseleave = card.onblur = () => hint.textContent = '点击封面放大预览';
    return card;
  });
  new IntersectionObserver(([entry]) => {
    section.classList.toggle('visible',entry.isIntersecting);
  }).observe(section);
  toggle.onclick = () => {
    const stopped = section.classList.toggle('paused');
    toggle.textContent = stopped ? '▷' : 'Ⅱ';
    toggle.setAttribute('aria-label',stopped ? '继续旋转' : '暂停旋转');
  };

  // Start with the same crop and rotation as the thumbnail, then reveal the full image.
  function zoom(back) {
    const card = cards[index], from = card.getBoundingClientRect(), to = image.getBoundingClientRect();
    if (reduced.matches || !to.width || !to.height) return;
    const rotation = new DOMMatrix(getComputedStyle(ring).transform);
    const angle = Math.atan2(rotation.b,rotation.a) + index * 2 * Math.PI / cards.length;
    const scale = Math.max(card.offsetWidth/to.width,card.offsetHeight/to.height);
    const dx = from.x + from.width/2 - to.x - to.width/2;
    const dy = from.y + from.height/2 - to.y - to.height/2;
    const cropX = Math.max(0,(to.width-card.offsetWidth/scale)/2);
    const cropY = Math.max(0,(to.height-card.offsetHeight/scale)/2);
    const frames = [{
      transform:'translate('+dx+'px,'+dy+'px) rotate('+Math.atan2(Math.sin(angle),Math.cos(angle))+'rad) scale('+scale+')',
      clipPath:'inset('+cropY+'px '+cropX+'px)'
    },{transform:'translate(0px,0px) rotate(0rad) scale(1)',clipPath:'inset(0px 0px)'}];
    return image.animate(back ? frames.reverse() : frames,{
      duration:back ? 320 : 540, easing:'cubic-bezier(.22,.78,.19,1)'
    });
  }
  async function show(i, direction=0) {
    if (modal.classList.contains('closing')) return;
    const token = ++revision;
    index = (i+works.length)%works.length;
    section.classList.add('viewing');
    animation?.cancel();
    image.style.visibility = 'hidden';
    image.src = cards[index].firstChild.src;
    const title = works[index][1];
    modal.querySelector('span').textContent = title;
    if (!modal.open) modal.showModal();
    try { await image.decode(); }
    catch { if (token===revision) modal.querySelector('span').textContent = '图片加载失败'; return; }
    if (token!==revision) return;
    image.style.visibility = '';
    if (!reduced.matches) animation = direction ?
      image.animate([{opacity:0,transform:'translateX('+direction*40+'px)'},{opacity:1,transform:'none'}],{duration:260}) : zoom(false);
  }
  async function dismiss() {
    if (modal.classList.contains('closing')) return;
    ++revision;
    modal.classList.add('closing');
    animation?.cancel();
    if (!image.style.visibility) await zoom(true)?.finished;
    modal.close();
    modal.classList.remove('closing');
    section.classList.remove('viewing');
  }
  prev.onclick = () => show(index-1,-1);
  next.onclick = () => show(index+1,1);
  close.onclick = dismiss;
  modal.oncancel = e => { e.preventDefault(); dismiss(); };
  modal.onclick = e => { if (e.target===modal) dismiss(); };
  modal.onkeydown = e => {
    if (e.key==='ArrowLeft') prev.click();
    if (e.key==='ArrowRight') next.click();
  };
})();
