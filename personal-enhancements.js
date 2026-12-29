(() => {
  const portrait = document.querySelector('#portrait-spin');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let x = 0, y = 0;
  if (portrait) {
    const draw = () => {
      portrait.style.setProperty('--rj-halo-x', x + 'px');
      portrait.style.setProperty('--rj-halo-y', y + 'px');
      frame = 0;
    };
    const reset = () => {
      x = y = 0;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    portrait.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduceMotion.matches || document.documentElement.dataset.motion === 'off') return;
      const rect = portrait.getBoundingClientRect();
      x = ((event.clientX - rect.left) / Math.max(1, rect.width) - .5) * 35;
      y = ((event.clientY - rect.top) / Math.max(1, rect.height) - .5) * 35;
      if (!frame) frame = requestAnimationFrame(draw);
    }, {passive:true});
    portrait.addEventListener('pointerleave', reset, {passive:true});
    portrait.addEventListener('pointercancel', reset, {passive:true});
  }
  const dock = document.querySelector('.rj-social-dock');
  const toggle = dock?.querySelector('.rj-dock-toggle');
  if (!dock || !toggle) return;
  const setOpen = open => {
    dock.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Hide social links' : 'Show social links');
  };
  toggle.addEventListener('click', () => setOpen(!dock.classList.contains('is-open')));
  dock.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dock.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!dock.contains(event.target)) setOpen(false);
  }, {passive:true});
  dock.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
})();
