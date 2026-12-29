(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed=()=>!reduce.matches&&document.documentElement.dataset.motion!=='off';
  // Decorative click ripple only on existing buttons; never intercept navigation.
  document.addEventListener('click',event=>{
    const el=event.target.closest?.('.btn');
    if(!el||!motionAllowed())return;
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height)return;
    if(getComputedStyle(el).position==='static')el.classList.add('rj-ripple-position');
    const mask=document.createElement('span');mask.className='rj-ripple-mask';mask.setAttribute('aria-hidden','true');
    const wave=document.createElement('span');wave.className='rj-ripple';
    wave.style.left=(event.detail?event.clientX-r.left:r.width/2)+'px';
    wave.style.top=(event.detail?event.clientY-r.top:r.height/2)+'px';
    wave.style.setProperty('--rj-ripple-scale',String(Math.ceil(Math.hypot(r.width,r.height)/6)*2));
    mask.append(wave);el.append(mask);setTimeout(()=>mask.remove(),700);
  });
  const glow=document.querySelector('.rj-scroll-glow');
  let frame=0;
  const updateGlow=()=>{
    const ratio=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
    if(glow&&motionAllowed())glow.style.setProperty('--rj-glow-y',(18+ratio*64).toFixed(1)+'%');
    frame=0;
  };
  const queueGlow=()=>{if(!frame)frame=requestAnimationFrame(updateGlow)};
  if(glow){updateGlow();addEventListener('scroll',queueGlow,{passive:true});addEventListener('resize',queueGlow,{passive:true});}
  const thanks=document.querySelector('.rj-thanks');
  if(thanks&&motionAllowed()&&'IntersectionObserver' in window){
    thanks.classList.add('rj-await-thanks');
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        thanks.classList.remove('rj-await-thanks');thanks.classList.add('rj-show-thanks');observer.disconnect();
      }
    },{threshold:.2});
    observer.observe(thanks);
  }
  // Watch the existing clipboard result, so the checkmark is never shown for failed copies.
  const copy=document.querySelector('#copy'),status=document.querySelector('#copy-status');
  if(copy&&status){
    new MutationObserver(()=>{
      const copied=status.textContent.trim()==='Email address copied';
      copy.classList.toggle('rj-copied',copied);
      status.classList.toggle('rj-copy-pop',copied);
    }).observe(status,{childList:true,characterData:true,subtree:true});
  }
  const dialog=document.querySelector('#rj-share-dialog'),open=document.querySelector('#rj-share-open'),select=document.querySelector('#rj-share-section'),url=document.querySelector('#rj-share-url'),shareStatus=document.querySelector('#rj-share-status'),native=document.querySelector('#rj-native-share');
  if(!dialog||!open||!select||!url||!shareStatus)return;
  const canonical='https://rithikjangid.github.io/';
  const sync=()=>{url.value=canonical+select.value;shareStatus.textContent='';};
  select.addEventListener('change',sync);
  open.addEventListener('click',()=>{
    const active=document.querySelector('nav a[aria-current="location"]')?.getAttribute('href');
    const isContact=document.querySelector('#contact')?.getBoundingClientRect().top<innerHeight*.5;
    const candidate=isContact?'#contact':active;
    select.value=[...select.options].some(o=>o.value===candidate)?candidate:'';
    sync();dialog.showModal();
  });
  dialog.querySelector('.rj-share-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(open.getClientRects().length)open.focus();else document.querySelector('.rj-dock-toggle')?.focus();});
  document.querySelector('#rj-share-copy').addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(url.value);shareStatus.textContent='✓ Link copied';}
    catch {url.focus();url.select();let done=false;try{done=document.execCommand('copy')}catch{}shareStatus.textContent=done?'✓ Link copied':'Link selected. Use Copy on your device.';}
  });
  if(native&&typeof navigator.share==='function'){
    native.hidden=false;native.addEventListener('click',async()=>{
      try {await navigator.share({title:'Rithik Jangid — Portfolio',url:url.value});shareStatus.textContent='Shared successfully.';}
      catch(e){if(e.name!=='AbortError')shareStatus.textContent='Use Copy link to share instead.';}
    });
  }
})();
