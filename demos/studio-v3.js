/* Independent, browser-only demo controls */
window.twelveStudio=(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, body=document.body;
const box=document.createElement('dialog');box.className='v-dialog';box.setAttribute('aria-labelledby','v-title');
const dock=document.createElement('nav');dock.className='v-dock';dock.setAttribute('aria-label','Portfolio links');
dock.innerHTML='<a href="./">← All 12</a><button id="v-guide">▷ Guided tour</button><button id="v-hire">Hire me ↗</button>';body.append(box,dock);
all('a[href="demos.html"],a[href="international-demos.html"]').forEach(a=>a.href='./');
let brand='',cleanup=()=>{};
function close(){cleanup();cleanup=()=>{};box.close()}
box.oncancel=e=>{e.preventDefault();close()};
box.onclick=e=>{if(e.target===box)close()};
function panel(title,html,extra=''){
 cleanup();cleanup=()=>{};box.className='v-dialog '+extra;
 box.innerHTML=`<div class="v-inner"><header class="v-line v-top"><div><small class="v-cap">${h(brand)} · Interactive demo</small><h2 id="v-title">${h(title)}</h2></div><button type="button" class="v-x" aria-label="Close window">×</button></header><div class="v-content">${html}</div></div>`;
 $('.v-x').onclick=close;if(!box.open)box.showModal();box.scrollTop=0;$('.v-x').focus({preventScroll:true});
}
function end(fn){cleanup=fn}
function btn(parent,label,action,cls='v-launch'){
 const node=document.createElement('button');node.type='button';node.className=cls;node.textContent=label;node.onclick=action;
 if(typeof parent==='string')parent=$(parent);parent?.append(node);return node;
}
function init(name,label,action,steps,parent){
 brand=name;const launch=()=>{if(!parent||typeof parent!=='string'||$(parent))return btn(parent,label,action)};
 if(parent)launch();
 const guide=i=>{
 let [title,copy,fn,target]=steps[i]; panel(title,`<div class="v-line"><small>STEP 0${i+1} / 0${steps.length}</small><progress max="${steps.length}" value="${i+1}"></progress></div><p class="v-intro">${h(copy)}</p><div class="v-line"><button id="v-try" class="v-main">${h(target||label)} ↗</button><div class="v-actions">${i?'<button id="v-prev">Back</button>':''}<button id="v-next">${i===steps.length-1?'Finish':'Next →'}</button></div></div>`,'v-narrow');
 $('#v-try').onclick=()=>{close();(fn||action)()};if(i)$('#v-prev').onclick=()=>guide(i-1);$('#v-next').onclick=()=>i===steps.length-1?close():guide(i+1);
 };
 $('#v-guide').onclick=()=>guide(0);
 $('#v-hire').onclick=()=>panel('Start a similar project',`<p class="v-intro">Interested in a site like ${h(name)}? Tell Rithik what you’re building, who it’s for and when you’d like to launch.</p><div class="v-actions"><a class="v-main" href="mailto:reetikjangid3644@gmail.com?subject=${encodeURIComponent('Project enquiry — '+name)}&body=${encodeURIComponent('Hi Rithik,\nI liked the '+name+' demo.\nMy business:\nProject goals:\nTimeline:\n')}">Email Rithik ↗</a><a href="../#contact">Portfolio & contact</a></div><p>reetikjangid3644@gmail.com</p>`,'v-narrow');
 return launch
}
function file(name,data,type='text/plain'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const printBtn='<button class="v-main v-no" onclick="window.print()">Print / Save PDF</button>';
const jump=s=>$(s)?.scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'});
return {q:$,all,h,reduced,box,close,panel,end,btn,init,file,printBtn,jump}
})();
