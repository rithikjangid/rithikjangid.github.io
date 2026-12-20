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

const lab = $('#lab');
const mount = $('#lab-content');
const money = n => '₹' + n.toLocaleString('en-IN', {maximumFractionDigits:2});
function display(title, explanation, colour='') {
  const output = $('.out');
  const heading = document.createElement('strong');
  heading.textContent = title;
  output.className = 'out ' + colour;
  output.replaceChildren(heading,document.createTextNode(explanation));
  output.scrollIntoView({block:'nearest'});
}
function mountDemo(explanation, fields) {
  mount.innerHTML = '<p class="explain">' + explanation + '</p>' + fields +
    '<div class="out" role="status" aria-live="polite"></div>';
  mount.querySelectorAll('form').forEach(form => {
    form.oninput = () => $('.out').replaceChildren();
  });
}
function examples(field, texts) {
  for (const [name, sample] of texts) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.onclick = () => {
      field.value = sample;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      field.form.requestSubmit();
    };
    $('.prompt').append(button);
  }
}
function orders() {
  const saved = new Map();
  mountDemo('Delivery costs ₹40 below ₹500. Orders of ₹500 or more qualify for free delivery. Cancelled orders owe no fee. Check the same ID twice to test duplicate handling.', `
    <form id="fees">
      <div class="fields">
        <label>Order ID<input name="idCode" value="A12" required maxlength="26" pattern=".*\\S.*"></label>
        <label>Status<select name="state"><option>Paid</option><option>Cancelled</option></select></label>
        <label>Basket (₹)<input type="number" min="0" max="9999999" step="0.01" value="500" name="basket" required></label>
        <label>Charged fee (₹)<input type="number" min="0" max="999999" step="0.01" value="40" name="fee" required></label>
      </div>
      <button class="btn blue">Check order</button>
    </form>`);
  $('#fees').onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = form.get('idCode').trim().toUpperCase();
    const fee = Number(form.get('fee'));
    const basket = Number(form.get('basket'));
    const state = form.get('state');
    const expected = state==='Cancelled' || basket>=500 ? 0 : 40;
    const next = JSON.stringify([state,basket,fee]);
    const action = !saved.has(id) ? 'Recorded' : saved.get(id) === next ? 'Duplicate ignored for' : 'Updated';
    saved.set(id,next);
    const verdict = fee===expected ? 'Correct fee' : fee>expected ? 'Overcharged' : 'Undercharged';
    display(verdict + (fee===expected ? '' : ' by ' + money(Math.round(Math.abs(fee-expected)*100)/100)),
      'Expected ' + money(expected) + ', charged ' + money(fee) + '. ' + action + ' ' + id + '. ' +
      saved.size + (saved.size===1 ? ' unique order' : ' unique orders') + ' in this demo.', fee===expected?'good':'warn');
  };
}
function router() {
  mountDemo('Try a sample or type a message. This prototype matches keywords locally. Mixed and unrecognised requests go to a person.', `
    <form id="route">
      <label>Customer message<textarea rows="3" required maxlength="500">Can I buy ten printed scarves?</textarea></label>
      <div class="prompt" aria-label="Example messages"></div>
      <button class="btn blue">Route enquiry</button>
    </form>`);
  const rules = [
    ['Sales',/\b(buy|order more|prices?|costs?|purchase|stock|available|availability|wholesale|discount|quote|sell|looking for)\b/i],
    ['Delivery',/\b(deliver(?:y|ed|ies)?|late|courier|where|track(?:ing)?|arriv(?:al|ing|e|ed)|shipping|shipment|dispatch(?:ed)?|shipped)\b/i],
    ['Returns',/\b(return(?:s|ed|ing)?|refund(?:s|ed)?|exchange|replace(?:ment)?|damaged|torn|broken|defective|wrong item)\b/i]
  ];
  $('#route').onsubmit = event => {
    event.preventDefault();
    const value = $('#route textarea').value.trim();
    const hits = rules.filter(([,pattern])=>pattern.test(value));
    if (!value) return display('Message needed','Enter a customer request or select an example.','warn');
    if (!hits.length) return display('Human review','No clear category matched. Ask the customer for details.','warn');
    if (hits.length>1) return display('Human review','This request matches multiple teams ('+hits.map(([team])=>team).join(', ')+'). A person should review it before replying.','warn');
    const [team,pattern] = hits[0];
    display(team+' queue','The term “'+value.match(pattern)[0]+'” matched the '+team.toLowerCase()+' rule. No message was sent.','good');
  };
  examples($('#route textarea'),[['Sales','Can I buy ten printed scarves?'],['Delivery','Mera order abhi tak nahi aaya. Tracking milegi?'],['Return','The bedsheet is torn. Can I exchange it?'],['Mixed','I want to return one scarf and buy two more.']]);
}
function shop() {
  mountDemo('Use the sample catalogue to calculate an item total, or search six shop policies by keyword. No real orders are placed.', `
    <div class="tabs"><button aria-pressed="true" aria-controls="quote">Get a quote</button><button aria-pressed="false" aria-controls="policy">Ask about policy</button></div>
    <form id="quote">
      <label>Product<select name="product"><option value="450">Indigo scarf · ₹450</option><option value="600" selected>Floral scarf · ₹600</option><option value="350">Striped scarf · ₹350</option></select></label>
      <label>Quantity (1–50)<input type="number" step="1" min="1" max="50" value="2" required name="quantity"></label>
      <button class="btn blue">Calculate quote</button>
    </form>
    <form id="policy" hidden>
      <label>Policy question<textarea required maxlength="400" rows="2">How long do I have to return an item?</textarea></label>
      <div class="prompt"></div><button class="btn blue">Find policy</button>
    </form>`);
  const rules=[
    [/\b(deliver(?:y|ies)|shipping|postage|freight)\b/i,'Delivery costs ₹40 on orders under ₹500. Orders of ₹500 or more and cancelled orders have no delivery fee.'],
    [/\b(returns?|send back|give back)\b/i,'Unused items can be returned within seven days.'],
    [/\b(damage[d]?|torn|broken|defective)\b/i,'Report damage within 48 hours.'],
    [/\b(hours?|open(?:s|ing)?|timing)\b/i,'The shop opens at 10 am on weekdays.'],
    [/\b(custom|customised|customized|minimum|personalised)\b/i,'Custom prints require a minimum order of 20 pieces.'],
    [/\b(wash(?:ing)?|care|clean|indigo)\b/i,'Hand-wash indigo fabric in cold water.']
  ];
  $('#quote').onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const qty=Number(form.get('quantity')), price=Number(form.get('product'));
    display(money(qty*price)+' item total',qty+' × '+money(price)+' each. Delivery and taxes are excluded.','good');
  };
  $('#policy').onsubmit = event => {
    event.preventDefault();
    const value = $('#policy textarea').value.trim();
    const hits = rules.filter(([pattern])=>pattern.test(value));
    if (hits.length!==1 || /\b(abroad|overseas|international\w*|outside India|other countries|worldwide|weekend\w*|sunday|saturday|refund\w*|closing|close|tracking|delivery time|how long .*deliver|ship to|deliver to|free returns?|exchange|fast|same.day|dry clean|machine wash)\b/i.test(value))
      return display('Human review','There is no single reliable match in the sample policies. Please check with the shop.','warn');
    display('Related policy · P0'+(rules.indexOf(hits[0])+1),hits[0][1]);
  };
  examples($('#policy textarea'),[['Returns','Can I return an unused item?'],['Damage','My order is damaged.'],['Overseas','Is overseas shipping available?']]);
  const tabs=document.querySelectorAll('.tabs button');
  for (const tab of tabs) tab.onclick=()=>{
    for (const item of tabs) {
      item.setAttribute('aria-pressed',String(item===tab));
      document.getElementById(item.getAttribute('aria-controls')).hidden = item!==tab;
    }
    $('.out').replaceChildren();
  };
}
const features = {orders, router, shop};
document.querySelectorAll('[data-open]').forEach(button=>{
  button.onclick=()=>{
    $('#lab-title').textContent=button.closest('article').querySelector('h3').textContent;
    features[button.dataset.open]();
    lab.showModal();
    lab.scrollTop=0;
  };
});
$('.x').onclick = () => lab.close();
lab.onclick = e => { if(e.target===lab) lab.close(); };
lab.onclose = () => mount.replaceChildren();
