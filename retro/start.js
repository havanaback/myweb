(() => {
  const instance=window.mountRetroComputerCord(document.getElementById('retro'));
  const demo=window.mountRetroComputerCord(document.getElementById('demo-retro'));
  const links=document.querySelector('.desk-links');
  if(links)links.append(...document.querySelectorAll('#retro .rc-social,#retro .rc-feedback'));
  window.addEventListener('pagehide',event=>{
    if(!event.persisted){instance.destroy();demo.destroy()}
  });
})();
