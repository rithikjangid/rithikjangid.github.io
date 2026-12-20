'use strict';
const $ = selector => document.querySelector(selector);
const nav = $('#links');
const menu = $('.hamb');
function toggleNav(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});
const anchors = Array.from(nav.querySelectorAll('a'));
function markSection() {
  const active = anchors.filter(a => $(a.hash).getBoundingClientRect().top < 145).pop();
  for (const a of anchors) {
    if (active === a) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
document.addEventListener('scroll', markSection, {passive:true});
markSection();

let copyTimer;
$('#copy').onclick = async () => {
  const address = $('.mailbox a');
  let copied = false;
  try {
    await navigator.clipboard.writeText(address.textContent);
    copied = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) selection.removeAllRanges();
  }
  clearTimeout(copyTimer);
  $('#copy-status').textContent = copied ? 'Email address copied' : 'Email selected. Use Copy on your device.';
  copyTimer = setTimeout(() => { $('#copy-status').textContent = ''; }, 3200);
};


// Theme preference persists on this device. Default is the existing light palette.
const root = document.documentElement;
const themeButton = $('#theme-toggle');
let theme = 'light';
try { theme = localStorage.getItem('rj-portfolio-theme') === 'dark' ? 'dark' : 'light'; } catch {}
function applyTheme(next) {
  root.dataset.theme = next;
  themeButton.setAttribute('aria-pressed', String(next === 'dark'));
  themeButton.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  themeButton.querySelector('.theme-label').textContent = next === 'dark' ? 'Light' : 'Dark';
  $('#theme-color').setAttribute('content', next === 'dark' ? '#0c1323' : '#ffffff');
  try { localStorage.setItem('rj-portfolio-theme', next); } catch {}
}
applyTheme(theme);
// Enable color transitions only after the initial theme has been painted.
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('theme-ready')));
themeButton.onclick = () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');

// Actual screenshot previews; native dialog manages keyboard focus and Escape.
const previewDialog = $('#project-preview');
const previewImage = $('#preview-image');
let previewTrigger;
document.querySelectorAll('[data-preview]').forEach(button => {
  button.onclick = () => {
    previewTrigger = button;
    const links = button.closest('article').querySelectorAll('.card-actions a');
    $('#preview-run').href = links[0].href;
    $('#preview-code').href = links[1].href;
    $('#preview-title').textContent = button.dataset.title;
    previewImage.src = button.dataset.preview;
    previewImage.alt = button.querySelector('img').alt;
    previewDialog.showModal();
    $('#preview-close').focus();
  };
});
$('#preview-close').onclick = () => previewDialog.close();
previewDialog.addEventListener('click', event => {
  if (event.target === previewDialog) previewDialog.close();
});
previewDialog.addEventListener('close', () => {
  previewImage.removeAttribute('src');
  if (previewTrigger) previewTrigger.focus();
});

// Reading progress and a convenient back-to-top control.
const progress = $('.scroll-progress');
const backTop = $('.back-top');
let ticking = false;
function scrollUI() {
  const height = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / height)) + ')';
  backTop.classList.toggle('visible', scrollY > 550);
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(scrollUI); ticking = true; }
}, {passive:true});
window.addEventListener('resize', scrollUI, {passive:true});
backTop.onclick = () => window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
scrollUI();

// Reveal content once it enters the viewport. No hidden content without JS.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold:.08});
  document.querySelectorAll('.section-top, .jobs article, .story').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) {
      el.classList.add('reveal-ready');
      observer.observe(el);
    }
  });
}

// Separate depth layers keep the name and orbit legible during a turn.
const portrait = $('#portrait-spin');
const rotor = portrait.querySelector('.portrait-turn');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
for (let depth = -6; depth <= 6; depth++) {
  const edge = document.createElement('span');
  edge.className = 'disc-edge';
  edge.setAttribute('aria-hidden', 'true');
  edge.style.setProperty('--depth', depth + 'px');
  rotor.prepend(edge);
}
function centrePortrait() {
  portrait.style.removeProperty('--pitch');
  portrait.style.removeProperty('--yaw');
}
portrait.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || reducedMotion.matches || portrait.classList.contains('spinning')) return;
  const box = portrait.getBoundingClientRect();
  portrait.style.setProperty('--pitch', (0.5 - (e.clientY-box.top)/box.height)*16 + 'deg');
  portrait.style.setProperty('--yaw', ((e.clientX-box.left)/box.width-0.5)*24 + 'deg');
});
portrait.addEventListener('pointerleave', centrePortrait);
function rotatePortrait() {
  if (reducedMotion.matches || document.hidden) return;
  centrePortrait();
  portrait.classList.add('spinning');
}
portrait.onclick = rotatePortrait;
rotor.addEventListener('animationend', () => portrait.classList.remove('spinning'));
function motionPreference() {
  centrePortrait();
  portrait.classList.remove('spinning');
  portrait.disabled = reducedMotion.matches;
  portrait.setAttribute('aria-label', reducedMotion.matches ? 'Portrait of Rithik Jangid' : 'Spin portrait');
}
motionPreference();
reducedMotion.addEventListener('change', motionPreference);
setTimeout(() => {
  if (window.scrollY < 80 && !portrait.matches(':hover, :focus')) rotatePortrait();
}, 2200);

// Load captures made by automation-lab CI. Keep the local image until the
// replacement is decoded, so a cold CDN or failed build leaves a usable card.
async function refreshProjectPreviews() {
  const root = 'https://raw.githubusercontent.com/rithikjangid/automation-lab/portfolio-previews/captures/';
  const manifest = fetch(root + 'summaries.json')
    .then(res => res.ok ? res.json() : {}).catch(() => ({}));
  for (const button of document.querySelectorAll('[data-preview]')) {
    const card = button.closest('article');
    const link = card.querySelector('a[href*="/automation-lab/"]');
    const match = link && new URL(link.href).pathname.match(/\/([\w-]+)\.html$/);
    if (!match) continue;
    const key = match[1];
    const next = new Image();
    next.onload = async () => {
      const image = button.querySelector('img');
      image.width = next.naturalWidth;
      image.height = next.naturalHeight;
      image.src = button.dataset.preview = next.src;
      const summary = (await manifest)?.[key];
      if (typeof summary === 'string' && summary.trim()) {
        card.querySelector('.caption p').textContent = summary;
      }
    };
    next.src = root + key + '.jpg';
  }
}
refreshProjectPreviews();

