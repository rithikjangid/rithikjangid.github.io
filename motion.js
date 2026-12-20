(() => {
  const doc = document.documentElement;
  const button = document.querySelector('.motion-switch');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const portraitButton = document.querySelector('#portrait-spin');
  let paused = false;
  try { paused = localStorage.getItem('rj-motion') === 'off'; } catch {}
  function apply() {
    doc.dataset.motion = paused || reduce.matches ? 'off' : 'on';
    button.setAttribute('aria-pressed', String(paused));
    button.title = paused ? 'Resume animations' : 'Pause animations';
    button.setAttribute('aria-label', button.title);
    portraitButton.classList.remove('spinning');
  }
  apply();
  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    apply();
    try { localStorage.setItem('rj-motion', doc.dataset.motion); } catch {}
  });
  reduce.addEventListener('change',apply);
  document.querySelectorAll('.tools li').forEach((el,i)=>el.style.setProperty('--i',i));
  if ('IntersectionObserver' in window) {
    const enter = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        enter.unobserve(entry.target);
      }
    },{threshold:.1});
    document.querySelectorAll('.gallery article').forEach((el,i)=>{
      el.style.setProperty('--i',i);
      enter.observe(el);
    });
  }
  document.querySelectorAll('.hero, .gallery article').forEach(el=>{
    let frame = 0;
    el.addEventListener('pointermove',e=>{
      if (frame || paused || reduce.matches || e.pointerType !== 'mouse') return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const rect=el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX-rect.left)/rect.width*100)+'%');
        el.style.setProperty('--my', ((e.clientY-rect.top)/rect.height*100)+'%');
      });
    },{passive:true});
    el.addEventListener('pointerleave',()=>{
      cancelAnimationFrame(frame); frame=0;
      el.style.removeProperty('--mx'); el.style.removeProperty('--my');
    });
  });
})();
