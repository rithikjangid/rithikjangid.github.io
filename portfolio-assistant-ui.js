(()=>{
'use strict';
const assistant=PortfolioAssistant.create();
const $=id=>document.getElementById(id);
const toggle=$('rj-assistant-toggle'),panel=$('rj-assistant-panel'),log=$('rj-assistant-log'),input=$('rj-assistant-input'),form=$('rj-assistant-form'),chips=$('rj-assistant-chips');
const initial=['I’m a recruiter','I own an online shop','Show me his CV','Explore projects'];
function append(text,links=[],user=false){
 const message=document.createElement('div');message.className='rj-chat-message'+(user?' rj-chat-user':'');
 const body=document.createElement('div');body.textContent=text;message.append(body);
 for(const [label,url] of links){const a=document.createElement('a');a.href=url;a.textContent=label;if(url.startsWith('#'))a.onclick=()=>open(false);else{a.target='_blank';a.rel='noopener'}message.append(a)}
 log.append(message);log.scrollTop=log.scrollHeight;
}
function suggestions(list){chips.replaceChildren(...list.map(text=>{const b=document.createElement('button');b.type='button';b.textContent=text;return b}))}
function reset(){assistant.reset();log.replaceChildren();append('Hi! Welcome to Rithik’s portfolio. I can help you explore his experience, technical projects, CV or ways to automate your business. What would you like to know?');suggestions(initial)}
function open(value){panel.hidden=!value;toggle.setAttribute('aria-expanded',String(value));if(value){if(!log.children.length)reset();input.focus()}else{toggle.focus()}}
function submit(text){text=text.trim().slice(0,1500);if(!text)return;append(text,[],true);input.value='';const reply=assistant.reply(text);append(reply.text,reply.links);suggestions(reply.suggestions||[]);input.focus()}
toggle.onclick=()=>open(panel.hidden);
$('rj-assistant-close').onclick=()=>open(false);
$('rj-assistant-reset').onclick=()=>{reset();input.focus()};
form.onsubmit=e=>{e.preventDefault();submit(input.value)};
chips.onclick=e=>{if(e.target.tagName==='BUTTON')submit(e.target.textContent)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();open(false)}});
})();
