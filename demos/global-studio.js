'use strict';
// Check browser-local data before rendering it. No production authorization is implied.
const globalText=(v,max=1000)=>typeof v==='string'&&v.length<=max;
const globalObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const globalInt=(v,min=0,max=1000000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const globalList=(v,fn,max=500)=>Array.isArray(v)&&v.length<=max&&v.every(fn);
function checkedLocal(key,v,fallback){
 if(key.startsWith('luxury-flow-'))return globalList(v,x=>globalObject(x)&&globalInt(x.id,1,Number.MAX_SAFE_INTEGER)&&['trigger','extract','classify','review','crm','delay','notify','validate','invoice','verify','triage'].includes(x.type)&&globalText(x.label,40)&&globalText(x.config,120),12)&&new Set(v.map(x=>x.id)).size===v.length;
 if(key.startsWith('relay-rule-'))return globalObject(v)&&typeof v.on==='boolean'&&typeof v.min==='number'&&Number.isFinite(v.min)&&v.min>=0&&v.min<=1e9&&globalText(v.keyword,120);
 if(key==='luxury-shipments')return globalList(v,x=>globalObject(x)&&typeof x.id==='string'&&/^CP-\d+$/.test(x.id)&&['Ocean','Air'].includes(x.mode)&&globalText(x.from,100)&&globalText(x.to,100)&&globalText(x.eta,30)&&globalInt(x.stage,0,4)&&['Booked','Delayed','In transit','Delivered'].includes(x.status)&&globalList(x.route,r=>globalText(r,100),10),20)&&v.length>0;
 if(key==='luxury-events')return globalList(v,x=>globalObject(x)&&typeof x.id==='string'&&/^CP-\d+$/.test(x.id)&&globalText(x.note,200)&&globalText(x.time,80),40);
 if(key==='showroom-saved'||key==='real-fav')return globalList(v,x=>globalInt(x,0,30),30);
 if(key.endsWith('-dark'))return typeof v==='boolean';
 return true;
}
function readLocalChecked(key,fallback){try{let raw=localStorage.getItem('rj-global-'+key);if(raw===null||raw.length>1048576)return fallback;let v=JSON.parse(raw);if(!checkedLocal(key,v,fallback))return fallback;
 // Shipment route and display data are fictional fixed fixtures, not editable fields.
 if(key==='luxury-shipments'){if(!Array.isArray(fallback))return fallback;return fallback.map(base=>{let saved=v.find(x=>x.id===base.id);return saved?{...base,stage:saved.stage,status:saved.status}:{...base}})}
 return v}catch{return fallback}}
function writeLocalChecked(key,v){try{let raw=JSON.stringify(v);if(raw.length<=1048576&&checkedLocal(key,v))localStorage.setItem('rj-global-'+key,raw)}catch{}}
document.addEventListener('submit',e=>{let f=e.target;if(!(f instanceof HTMLFormElement))return;for(let c of f.elements){if(c.disabled||!['INPUT','TEXTAREA'].includes(c.tagName)||['checkbox','radio','button','submit','file','hidden','range','color'].includes(c.type))continue;let cap=c.tagName==='TEXTAREA'?10000:300;if(c.value.length>cap||(c.required&&c.type!=='number'&&!c.value.trim())||(c.type==='number'&&c.value!==''&&(!Number.isFinite(c.valueAsNumber)||Math.abs(c.valueAsNumber)>1e9))){e.preventDefault();e.stopImmediatePropagation();c.focus();toast('Please use a valid, shorter value.');break;}}},true);

const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)], E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), money=(n,cur='USD')=>new Intl.NumberFormat('en-US',{style:'currency',currency:cur,maximumFractionDigits:0}).format(n), fmt=n=>new Intl.NumberFormat('en-US').format(n);
function getLocal(key,fallback){return readLocalChecked(key,fallback)}
function saveLocal(key,val){writeLocalChecked(key,val)}
let toastTimer;function toast(msg){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.remove(),2900)}
function download(name,text,type='text/plain'){let url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Download ready')}
function modal(title,html){let m=$('#modal');if(!m){m=document.createElement('div');m.id='modal';m.className='modal';document.body.append(m);m.addEventListener('click',e=>{if(e.target===m)closeModal()})}m.innerHTML='<section class="dialog" role="dialog" aria-modal="true" aria-label="'+E(title)+'"><div class="between" style="margin-bottom:18px"><h2>'+E(title)+'</h2><button class="close" aria-label="Close dialog" onclick="closeModal()">×</button></div>'+html+'</section>';m.hidden=false;m.querySelector('.close').focus()}
function closeModal(){let m=$('#modal');if(m)m.hidden=true}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()})
function kpi(label,value,trend,sub=''){return '<div class="card kpi"><div class="muted small">'+E(label)+'</div><strong>'+E(value)+'</strong><span class="trend">'+E(trend)+'</span> <span class="muted tiny">'+E(sub)+'</span><div class="spark" aria-hidden="true">'+[11,18,15,26,20,29,33,27,37].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div></div>'}
function tabs(el,value,cb){$$('button',el).forEach(b=>b.addEventListener('click',()=>{$$('button',el).forEach(x=>x.classList.toggle('active',x===b));cb(b.dataset.value??b.textContent.trim())}))}
function lineChart(el,series,colors,labels){let ctx=el.getContext('2d'),w=Math.max(320,el.clientWidth),h=el.clientHeight||220,d=Math.min(devicePixelRatio||1,2);el.width=w*d;el.height=h*d;ctx.scale(d,d);let max=Math.max(...series.flat())*1.12,pad=14;const x=i=>pad+i*(w-2*pad)/(series[0].length-1),y=v=>h-20-(h-38)*v/max;ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--line');ctx.lineWidth=1;ctx.setLineDash([3,5]);for(let i=0;i<5;i++){let ty=18+i*(h-38)/4;ctx.beginPath();ctx.moveTo(pad,ty);ctx.lineTo(w-pad,ty);ctx.stroke()}ctx.setLineDash([]);series.forEach((s,i)=>{let color=colors[i];if(i===0){let grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,color+'55');grad.addColorStop(1,color+'00');ctx.beginPath();ctx.moveTo(x(0),h-20);s.forEach((v,j)=>ctx.lineTo(x(j),y(v)));ctx.lineTo(x(s.length-1),h-20);ctx.fillStyle=grad;ctx.fill()}ctx.beginPath();s.forEach((v,j)=>j?ctx.lineTo(x(j),y(v)):ctx.moveTo(x(j),y(v)));ctx.strokeStyle=color;ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();s.forEach((v,j)=>{ctx.beginPath();ctx.arc(x(j),y(v),3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()})});if(labels)el.setAttribute('aria-label',labels)}
function attachTheme(){let key=document.body.dataset.project;const b=$('#theme');if(!b)return;function update(){let enabled=getLocal(key+'-dark',false);document.body.classList.toggle('dark',enabled);b.textContent=enabled?'☀':'☾';b.setAttribute('aria-label',enabled?'Switch to light mode':'Switch to dark mode')}update();b.onclick=()=>{saveLocal(key+'-dark',!getLocal(key+'-dark',false));update();window.dispatchEvent(new Event('resize'))}}
attachTheme();
