// Browser-side schema checks only; they are not server authorization.
const demoText=(v,max=1000)=>typeof v==='string' && v.length<=max;
const demoNumber=(v,min=0,max=1e9)=>typeof v==='number' && Number.isFinite(v) && v>=min && v<=max;
const demoInt=(v,min=0,max=1e9)=>demoNumber(v,min,max)&&Number.isInteger(v);
const demoObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const demoDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v));
const demoArray=(v,check,max=500)=>Array.isArray(v)&&v.length<=max&&v.every(check);
function demoStored(key,v){
 const title=x=>demoText(x,160)&&x.trim().length>0;
 const quote=q=>demoObj(q)&&typeof q.id==='string'&&/^EM-\d{1,12}$/.test(q.id)&&title(q.customer)&&demoDate(q.date)&&[0,5,12,18].includes(q.gst)&&['Draft','Sent','Accepted','Declined'].includes(q.status)&&demoArray(q.items,l=>demoObj(l)&&title(l.name)&&demoInt(l.qty,1,1000000)&&demoNumber(l.price),200);
 if(key==='eco-cust-v1')return demoArray(v,x=>demoObj(x)&&title(x.name)&&title(x.contact)&&demoText(x.email,254));
 if(key==='eco-prod-v1')return demoArray(v,x=>demoObj(x)&&title(x.name)&&demoNumber(x.price)&&demoInt(x.stock)&& (x.threshold===undefined||demoInt(x.threshold))&&(x.unitCost===undefined||demoNumber(x.unitCost)))&&v.length>0;
 if(key==='eco-quotes-v1')return demoArray(v,quote);
 if(key==='eco-invoices-v3')return demoArray(v,x=>quote(x)&&/^INV-\d{1,12}$/.test(x.number)&&demoDate(x.issued)&&demoNumber(x.cost));
 if(key==='flowdesk-v1')return demoArray(v,x=>demoObj(x)&&Number.isSafeInteger(x.id)&&x.id>0&&title(x.name)&&title(x.company)&&demoText(x.subject,300)&&demoText(x.message,10000)&&['Website','Email','WhatsApp','LinkedIn','Referral'].includes(x.source)&&['New','In progress','Resolved'].includes(x.status))&&v.length>0;
 if(key==='flowdesk-drafts-v1'||key==='flowdesk-subjects-v3')return demoObj(v)&&Object.entries(v).length<=500&&Object.entries(v).every(([k,t])=>/^\d{1,16}$/.test(k)&&demoText(t,10000));
 if(key==='wellnest-bookings-v1')return demoArray(v,x=>demoObj(x)&&typeof x.id==='string'&&/^WN-\d{1,12}$/.test(x.id)&&title(x.name)&&demoInt(x.doctor,1,3)&&demoDate(x.date)&&/^\d{2}:\d{2} [AP]M$/.test(x.slot)&&['First consultation','Follow-up','Routine check-up'].includes(x.type)&&['Confirmed','Cancelled'].includes(x.status));
 if(key==='forme-cart-v1')return demoObj(v)&&Object.entries(v).every(([k,n])=>/^[1-6]$/.test(k)&&demoInt(n,1,999));
 if(key==='forme-wishlist-v2')return demoArray(v,x=>demoInt(x,1,6),6);
 return true;
}
function demoRead(k,d){try{const raw=localStorage.getItem(k);if(raw===null||raw.length>1048576)return d;const v=JSON.parse(raw);return demoStored(k,v)?v:d}catch{return d}}
function demoWrite(k,v){try{const raw=JSON.stringify(v);if(raw.length<=1048576&&demoStored(k,v))localStorage.setItem(k,raw)}catch{}}
function demoCsvCell(v){let t=String(v??'');if(typeof v==='string'&&/^[\s\uFEFF]*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}
// Validate real form submissions, including dynamically generated forms.
document.addEventListener('submit',e=>{const f=e.target;if(!(f instanceof HTMLFormElement))return;for(const c of f.elements){if(c.disabled||!['INPUT','TEXTAREA'].includes(c.tagName)||['checkbox','radio','button','submit','file','hidden','range','color'].includes(c.type))continue;const cap=c.tagName==='TEXTAREA'?10000:300;const v=c.value;if(v.length>cap||(c.required&&c.type!=='number'&&!v.trim())||(c.type==='number'&&v!==''&&(!Number.isFinite(c.valueAsNumber)||Math.abs(c.valueAsNumber)>1e9))){e.preventDefault();e.stopImmediatePropagation();c.focus();toast('Please use a valid, shorter value.');break;}}},true);
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),money=v=>'₹'+Number(v||0).toLocaleString('en-IN',{maximumFractionDigits:2}),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),load=demoRead,save=demoWrite,today=()=>new Date().toISOString().slice(0,10),day=s=>new Date(s+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),toast=t=>{let n=$('#toast');if(!n){n=document.createElement('div');n.id='toast';n.className='toast';document.body.append(n)}n.textContent=t;n.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>n.classList.remove('show'),2800)},modal=(html)=>{$('#modal').innerHTML='<div class="modalbox">'+html+'</div>';$('#modal').classList.add('open')},closeModal=()=>$('#modal').classList.remove('open');document.addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal'))closeModal()});function csvDownload(name,rows){let blob=new Blob([rows.map(row=>row.map(demoCsvCell).join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
