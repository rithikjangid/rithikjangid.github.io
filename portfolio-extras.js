(() => {
'use strict';
const base='https://rithikjangid.github.io/automation-lab/';
const projects={
 orders:{title:'Automated Order Verification',summary:'Verify delivery fees and prevent inconsistent order records. Walk through the existing demo’s order-processing logic.',demo:'orders.html',steps:[
  ['Receive order','Accept the webhook payload through POST /webhook/orders.','Try a sample order with delivery charges in the demo.'],
  ['Validate','Validate integer paise amounts and compare the submitted delivery fee with the rules.','A discrepancy is flagged instead of silently accepted.'],
  ['Check duplicates','SQLite enforces unique order IDs. Identical retries return the previous decision; changed details return HTTP 409.','Resubmit an identical order, then change its details.'],
  ['Audit result','Record verification decisions and review the sample batch.','Six sample requests produce three reviews, one duplicate, one conflict and ₹120 absolute fee discrepancy.']
 ]},
 enquiry:{title:'Customer Enquiry Automation',summary:'Route a support request, review a suggested response and handle ambiguous matches without sending a real message.',demo:'routing.html',steps:[
  ['Receive message','Accept a message through POST /enquiries.','Try a delivery-tracking request.'],
  ['Compare patterns','Compare character-level TF-IDF vectors with labelled examples using cosine similarity.','Inspect the matching scores in the demo.'],
  ['Route or escalate','Select the relevant route when the match is clear; escalate competing or unclear matches for human review.','Try a refund request combined with a bulk discount.'],
  ['Review draft','A reviewer can edit and locally approve the suggested reply or escalate it.','The demo does not send a real customer message.']
 ]},
 policy:{title:'Product & Policy Assistant',summary:'Answer product and shop-policy questions with handbook references and calculate itemised totals using the listed rules.',demo:'assistant.html',steps:[
  ['Ask question','Accept a question through POST /ask.','Ask about delivery or the cost of a basket.'],
  ['Retrieve sources','Rank handbook passages with TF-IDF to find relevant information.','Check the source references returned with the answer.'],
  ['Calculate or answer','Use listed prices and shipping rules for totals, rather than inventing values.','One indigo scarf and one canvas tote cost ₹1,050 including delivery.'],
  ['Return or escalate','Return the answer with references, or direct unsupported questions to human support.','Ask about a warranty to test fallback.']
 ]}
};
const skills={
 Python:{description:'Python is the backend language across all three featured automation projects.',examples:[['orders','Python order validation and business rules'],['enquiry','Python-based routing and draft review'],['policy','Python-based retrieval and pricing logic']]},
 SQL:{description:'The order verification project demonstrates persistent records and unique IDs using SQLite.',examples:[['orders','SQLite order storage, unique IDs and decision records']]},
 'REST APIs':{description:'Each of the three featured projects demonstrates an HTTP endpoint implemented with FastAPI.',examples:[['orders','POST /webhook/orders'],['enquiry','POST /enquiries'],['policy','POST /ask']]},
 Git:{description:'All three projects have linked GitHub source repositories for reviewing implementation and development history.',examples:[['orders','Order verification source'],['enquiry','Customer enquiry source'],['policy','Product and policy assistant source']]},
 pytest:{description:'pytest is listed among Rithik’s skills. The featured project walkthroughs explain edge cases, but no specific pytest coverage is claimed here.',examples:[['orders','Related testing example: duplicate and conflict handling'],['enquiry','Related testing example: ambiguous request escalation']]},
 pandas:{description:'pandas is listed among Rithik’s skills. The order audit is a related data-processing use case; the featured demo does not claim a pandas implementation.',examples:[['orders','Related use case: batch order auditing']]}
};
const dialog=document.getElementById('rj-extras-dialog'), title=document.getElementById('rj-extras-title'), content=document.getElementById('rj-extras-content');
if(!dialog||!title||!content)return;
let origin=null;
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
const button=(cls,txt,fn)=>{const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
const link=(cls,txt,href)=>{const a=el('a',cls,txt);a.href=href;if(href.startsWith('https:')){a.target='_blank';a.rel='noopener'}return a};
function set(titleText,trigger){if(!dialog.open){origin=trigger||document.activeElement;dialog.showModal()}title.textContent=titleText;content.replaceChildren();dialog.scrollTop=0;dialog.querySelector('.rj-extras-close').focus()}
function openWorkflow(id,trigger){
 const p=projects[id];if(!p)return;set(p.title,trigger);
 content.append(el('p','rj-extras-intro',p.summary));
 const flow=el('div','rj-flow');flow.setAttribute('role','group');flow.setAttribute('aria-label','Workflow stages');
 const detail=el('div','rj-step-content');detail.setAttribute('aria-live','polite');
 const controls=el('div','rj-extra-controls'),position=el('span','rj-step-position');let current=0;
 const prev=button('btn outline','Previous',()=>render(current-1)),next=button('btn outline','Next step',()=>render(current+1));
 const demo=link('btn blue','Open live demo',base+p.demo);
 const nodes=p.steps.map((step,i)=>{const b=button('','',()=>render(i));b.append(el('span','rj-flow-n','Step '+(i+1)),el('span','',step[0]));flow.append(b);return b});
 function render(i){if(i<0||i>=p.steps.length)return;current=i;nodes.forEach((b,n)=>{if(n===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});const [name,description,sample]=p.steps[i];const example=el('div','rj-step-example');example.append(el('strong','','What to try'),el('p','',sample));detail.replaceChildren(el('h3','',name),el('p','',description),example);position.textContent='Step '+(i+1)+' of '+p.steps.length;prev.disabled=i===0;next.disabled=i===p.steps.length-1}
 controls.append(position,prev,next,demo);content.append(flow,detail,controls);render(0);
}
function openSkill(skill,trigger){
 const data=skills[skill];if(!data)return;set(skill,trigger);content.append(el('p','rj-extras-intro',data.description));
 const list=el('div','rj-extra-list');
 for(const [id,desc] of data.examples){const item=el('div','rj-extra-item');item.append(el('strong','',projects[id].title),el('p','',desc),button('','View workflow',()=>openWorkflow(id)));list.append(item)}
 content.append(list);
}
function quickLink(label,href,icon){const a=link('',label,href);const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','ico');svg.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#'+icon);svg.append(use);a.prepend(svg);if(href.startsWith('#'))a.onclick=()=>dialog.close();return a;}
function openRecruiter(trigger){
 set('Recruiter quick access',trigger);
 content.append(el('p','rj-extras-intro','Rithik Jangid · Final-year Computer Science & Engineering student · Jaipur, India. Former Python Developer Intern at STPI. Focused on Python backend development and AI automation.'));
 const grid=el('div','rj-recruiter-grid');grid.append(quickLink('View résumé','Rithik-Jangid-AI-Automation.pdf','i-file'),quickLink('Technical projects','#projects','i-layers'),quickLink('Technical skills','#skills','i-layers'),quickLink('Internship experience','#experience','i-file'),quickLink('GitHub profile','https://github.com/rithikjangid','i-gh'),quickLink('LinkedIn profile','https://www.linkedin.com/in/rithik-jangid-818208291/','i-li'),quickLink('Contact Rithik','#contact','i-mail'));content.append(grid);
}
document.addEventListener('click',e=>{const trigger=e.target.closest('[data-rj-workflow],[data-rj-skill],[data-rj-recruiter]');if(!trigger)return;if(trigger.hasAttribute('data-rj-workflow'))openWorkflow(trigger.dataset.rjWorkflow,trigger);else if(trigger.hasAttribute('data-rj-skill'))openSkill(trigger.dataset.rjSkill,trigger);else openRecruiter(trigger)});
dialog.querySelector('.rj-extras-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{if(origin?.isConnected)origin.focus();origin=null});
})();
