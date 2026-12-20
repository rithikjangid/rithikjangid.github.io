(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const updatePreference = () => { doc.dataset.motion = reduce.matches ? 'off' : 'on'; };
  updatePreference();
  reduce.addEventListener('change', updatePreference);

  document.querySelectorAll('.tools li').forEach((el, i) => el.style.setProperty('--i', i));
  if ('IntersectionObserver' in window) {
    const enter = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        enter.unobserve(entry.target);
      }
    }, { threshold: .12 });
    for (const group of ['.gallery article', '.milestones li', '.focus-card']) {
      document.querySelectorAll(group).forEach((el, i) => {
        el.style.setProperty('--i', i);
        enter.observe(el);
      });
    }
  }

  // Only run continuous decorative animation when its section is visible.
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => target.classList.toggle('motion-outside', !isIntersecting));
    }, {rootMargin: '80px 0px'});
    document.querySelectorAll('.hero, .tools, footer').forEach(el => visibility.observe(el));
  }

  // Ease the pointer highlight to its target and stop work when settled.
  for (const el of document.querySelectorAll('.hero, .gallery article')) {
    const baseX = el.matches('.hero') ? 77 : 50;
    const baseY = el.matches('.hero') ? 44 : 20;
    let x = baseX, y = baseY, targetX = x, targetY = y, frame = 0, previous = 0;
    function ease(now) {
      frame = 0;
      if (reduce.matches) {
        el.style.removeProperty('--mx');
        el.style.removeProperty('--my');
        x = targetX = baseX; y = targetY = baseY; previous = 0;
        return;
      }
      const blend = 1 - Math.exp(-Math.min(48, previous ? now - previous : 16) / 98);
      previous = now;
      x += (targetX - x) * blend; y += (targetY - y) * blend;
      if (Math.abs(x - targetX) + Math.abs(y - targetY) < .12) {
        x = targetX; y = targetY; previous = 0;
      } else frame = requestAnimationFrame(ease);
      el.style.setProperty('--mx', x.toFixed(2) + '%');
      el.style.setProperty('--my', y.toFixed(2) + '%');
    }
    const start = () => { if (!frame) frame = requestAnimationFrame(ease); };
    el.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = (event.clientX - rect.left) / rect.width * 100;
      targetY = (event.clientY - rect.top) / rect.height * 100;
      start();
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      targetX = baseX; targetY = baseY; start();
    });
    reduce.addEventListener('change', start);
  }
})();
