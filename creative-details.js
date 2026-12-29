(() => {
  const clock = document.querySelector('#rj-jaipur-clock');
  if (clock) {
    const format = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
    const tick = () => {clock.textContent = format.format(new Date()) + ' IST';};
    tick();
    let timer;
    const syncClock = () => {
      clearInterval(timer);
      if (!document.hidden) {tick();timer = setInterval(tick, 1000);}
    };
    syncClock();
    document.addEventListener('visibilitychange',syncClock);
  }

  // Brief brand-dot entrance in the tab, then restore the original favicon.
  const icon = document.querySelector('link[rel="icon"]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (icon && !reduce.matches && !document.hidden && document.documentElement.dataset.motion !== 'off') {
    const original = icon.getAttribute('href');
    const mark = 'M2 40V4h16.8C28 4 33 8.9 33 16.4c0 5.4-2.7 9.3-7.6 11L34 40H23.5l-7.2-11.1h-5.5V40zm8.8-18.8h7.5c3.8 0 5.8-1.7 5.8-4.7 0-3.1-2.1-4.7-5.8-4.7h-7.5zM37 4h16v23c0 9.1-5.4 13.5-14.1 13.5h-1.8l-5.3-8h6.7c3.6 0 5.6-1.5 5.6-5.7v-15H37z';
    const frames = [3.7,4.5,5.3,4.8,4.2,4.8];
    let index = 0;
    const id = setInterval(() => {
      if (index >= frames.length || document.hidden || reduce.matches) {clearInterval(id);icon.setAttribute('href',original);return;}
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 44"><path fill="#11141b" fill-rule="evenodd" d="'+mark+'"/><circle cx="60.6" cy="35.7" r="'+frames[index++]+'" fill="#204cff"/></svg>';
      icon.href = 'data:image/svg+xml,'+encodeURIComponent(svg);
    },260);
  }

  // Five quick clicks on the RJ logo reveal a small, non-command secret.
  const dialog=document.querySelector('#rj-easter-egg');
  const brand=document.querySelector('.brand');
  if(!dialog || !brand) return;
  const close=dialog.querySelector('.rj-easter-close');
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>brand.focus());
  let clicks=0,last=0;
  brand.addEventListener('click',()=>{
    const now=Date.now();clicks=now-last<1600?clicks+1:1;last=now;
    if(clicks===5){clicks=0;if(!dialog.open){dialog.showModal();close.focus();}}
  });
})();
