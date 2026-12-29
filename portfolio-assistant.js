/* Local portfolio knowledge retrieval + contextual answer composition.
   This uses only verified portfolio facts, no API, model download, or secrets. */
(function(root,factory){const exported=factory();if(typeof module==='object'&&module.exports)module.exports=exported;else root.PortfolioAssistant=exported})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const base='https://rithikjangid.github.io/',lab=base+'automation-lab/',github='https://github.com/rithikjangid',cv=base+'Rithik-Jangid-AI-Automation.pdf',linkedin='https://www.linkedin.com/in/rithik-jangid-818208291/',email='mailto:reetikjangid3644@gmail.com';
const project=[
 {id:'orders',title:'Automated Order Verification',short:'order verification',demo:lab+'orders.html',repo:github+'/automated-order-verification',
 terms:['order','orders','delivery charge','delivery charges','delivery fee','delivery fees','shipping fee','shipping fees','shipping charge','shipping charges','duplicate','repeated order','transaction','checkout','invoice','webhook','idempotency','audit','billing','overcharge','overcharging','overcharged','fee discrepancy','incorrect fee','incorrect shipping'],
 goal:'detect incorrect delivery charges and repeated order submissions before records become inconsistent',
 method:'A FastAPI endpoint validates integer paise amounts, checks the expected delivery fee, and records decisions in SQLite. An exact retry reuses the stored decision; changed details for an existing order return HTTP 409.',
 proof:'In the published sample audit, six requests produce four unique orders, three reviews, one duplicate and one conflict, with ₹120 in absolute fee discrepancies.',
 limit:'The demonstration uses fictional order data. It does not claim to integrate with a live store or process payments.',
 suggestion:'Start with the rules that determine your delivery fees, then validate incoming orders, prevent duplicate processing, and send exceptions for review.',
 prompt:'Would you like to see how the duplicate-order check is handled, or try the sample audit?'},
 {id:'enquiries',title:'Customer Enquiry Automation',short:'enquiry routing',demo:lab+'routing.html',repo:github+'/customer-enquiry-automation',
 terms:['enquiry','enquiries','inquiry','inquiries','customer support','customer service','customer message','support ticket','support tickets','ticket','tickets','email routing','message','messages','email inbox','respond','responding','replies','reply','complaint','tracking','classify','classification','triage','mixed request','cosine similarity','classifier'],
 goal:'route recurring customer messages, prepare drafts and escalate ambiguous requests for a person to review',
 method:'FastAPI compares customer enquiries with labelled examples using character-level TF-IDF and cosine similarity. It suggests a category and draft response, with human review for unclear or competing matches.',
 proof:'Try a tracking message and then a combined refund and bulk-discount request to see how the routing scores and review state change.',
 limit:'The demo does not actually send messages. Approval and escalation are simulated, and the similarity scores are not probabilities.',
 suggestion:'Group your incoming enquiries into categories, suggest a routing decision and draft, then let a team member approve uncertain messages.',
 prompt:'Would you like to explore its matching scores, or discuss how to adapt the workflow to your inbox?'},
 {id:'policy',title:'Product & Policy Assistant',short:'handbook assistant',demo:lab+'assistant.html',repo:github+'/product-policy-assistant',
 terms:['policy','policies','product','products','handbook','knowledge base','faq','frequently asked','same questions','repeated questions','questions about','warranty','returns','return policy','product question','catalog','catalogue','itemised','basket total','retrieval','cite','citation','document search','support answer'],
 goal:'answer product and policy questions using source-backed information rather than inventing missing rules',
 method:'A FastAPI endpoint retrieves relevant passages from a sample shop handbook using TF-IDF, cites the sources, and calculates itemised totals from the listed pricing and shipping rules.',
 proof:'The demo calculates ₹1,050 for one indigo scarf and one canvas tote including delivery. An unsupported warranty question triggers a handoff.',
 limit:'This is grounded in a fictional shop handbook, not a general-purpose model or live inventory system. Unsupported questions are sent to support.',
 suggestion:'Make your approved product and policy documents searchable; provide answers with references and escalate questions that the documents do not cover.',
 prompt:'Would you like to try a pricing example, or see how the assistant handles a missing policy?'}
];
const records=[
 {id:'profile',terms:['who','introduce','about rithik','about him','background','tell me about','tell me','profile','what does he do','who is','about yourself','yourself'],text:'Rithik Jangid is a B.Tech Computer Science and Engineering student in Jaipur, expected to graduate in 2027. He focuses on Python backend engineering and practical AI automation, and has completed internships at STPI and Bussibees.',links:[['Portfolio',base],['Résumé',cv]]},
 {id:'education',terms:['education','degree','college','university','qualification','qualifications','graduate','graduation','student','btech','b tech','study','studying','school','academic'],text:'He studies Computer Science and Engineering at Poornima College of Engineering, Jaipur, with expected graduation in 2027.',links:[['Résumé',cv]]},
 {id:'experience',terms:['experience','intern','internship','internships','stpi','bussibees','work history','past work','previous work','professional experience','throughput','production bugs','performance improvements'],text:'At STPI (Jun–Jul 2025), he optimised REST API code, refactored legacy Python and added unit tests. His portfolio reports 25% higher data throughput and 15% fewer production bugs as internship results. At Bussibees (Jul–Aug 2024), he developed responsive frontend components.',links:[['Résumé',cv]]},
 {id:'skills',terms:['skills','technologies','technology','tech stack','stack','programming','languages','python','fastapi','rest api','rest apis','sql','sqlite','javascript','html','css','n8n','scikit learn','pandas','pytest','testing','git','github actions','backend','frontend','machine learning'],text:'His toolkit includes Python, FastAPI, SQL and SQLite, REST APIs, HTML/CSS/JavaScript, scikit-learn TF-IDF, n8n workflow integrations, Git and software testing. His demos show how these tools work together rather than only listing them.',links:[['Technical projects',lab],['GitHub',github]]},
 {id:'availability',terms:['available','availability','internship opportunity','hire','hiring','recruit','full time','part time','freelance','job','remote','jaipur','location','based','where','relocate','recruiter','candidate','recruitment','interview','position','technical fit','suitable for','why hire','why should'],text:'Rithik is based in Jaipur, India, and his published portfolio states that he is open to Python backend and AI automation internship opportunities in Jaipur or remotely. For other engagement arrangements, contact him directly.',links:[['LinkedIn',linkedin],['Email Rithik',email]]},
 {id:'achievements',terms:['achievement','achievements','hackathon','competition','codechef','coding problems','mujx','awards'],text:'His portfolio reports a top-10 placement among 128 teams at MUJX 2024 and 150+ problems solved on CodeChef.',links:[['Portfolio',base]]}
];
const intents={
 resume:['cv','resume','curriculum vitae','download resume','resume pdf','resume link','send cv','resume download','share cv'],
 source:['github','source','source code','repository','repositories','repo','repos','code link','see code'],
 demos:['demo','demos','try','test','run','live','showcase','example','examples','projects','project','what has he built','work samples'],
 contact:['contact','email','linkedin','reach out','get in touch','connect','talk to','schedule','meeting','book a call','phone'],
 business:['business','client','company','shop','retail','ecommerce','e commerce','store','merchant','customers','owner','automation solution','automate','workflow','workflow automation','save time','manual work','repetitive work','repetitive tasks','business process','save effort','help my team','help us','help me','how can he help','build for me'],
 technical:['how does','how did','how it works','how work','under the hood','technical','find answers','find','retrieve','architecture','implementation','implemented','build','built','endpoint','api','explain','how is','mechanism','database','algorithm','working'],
 results:['result','results','example','examples','proof','evidence','sample','measure','metric','outcome','performance','accuracy','how much','show what','test case'],
 limits:['limitation','limitations','can it','can he','actually','real','production','send','integration','integrate','does it','why not','support','without'],
 compare:['compare','comparison','difference','different','versus','vs','which is better','which project','best project','which one','recommend'],
 greeting:['hi','hello','hey','good morning','good evening','good afternoon','namaste','hlo'],
 thanks:['thanks','thank you','appreciate it','cheers'],
 pricing:['charge','pricing','rate','hourly rate','salary','budget','cost of service','how much do you charge','cost of hiring','fees for building','quote'],
 unknown:['age','birthday','phone number','salary','gpa','cgpa','client list','paid clients','certifications','certificates','availability date','notice period','personal address']
};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const unique=arr=>[...new Set(arr)];
function distance(a,b){if(Math.abs(a.length-b.length)>1)return 2;let p=0,i=0,j=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++p>1)return 2;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return p+(i<a.length||j<b.length?1:0)}
function matchScore(q,terms){const words=q.split(' ');let points=0,matches=[];for(const term of terms){const t=norm(term);if(!t)continue;let exact=(' '+q+' ').includes(' '+t+' ');let fuzzy=!exact&&!t.includes(' ')&&t.length>=5&&words.some(w=>w.length>=5&&distance(w,t)<=1);if(exact||fuzzy){points+=(t.includes(' ')?4:2)*(exact?1:.65);matches.push(t)}}return{score:points,matches}}
const ordinal={first:0,second:1,third:2,'1':0,'2':1,'3':2};
const projectLinks=p=>[[p.title+' — demo',p.demo],[p.title+' — source',p.repo]];
function create(){let state={lastProject:null,role:null,lastIntent:null,turn:0,seen:{},lastTopics:[]};
function reply(raw){
 const original=String(raw||'').slice(0,1500);
 let q=norm(original);
 const hinglish=/\b(kya|kaise|karo|dikhao|batao|chahiye|hai|hota|mera|meri|mujhe|aap|namaste|shukriya|karna|kar sakta|kaam|madad|bhejo)\b/i.test(q)||/[\u0900-\u097f]/.test(original);
 const substitutions=[[/\b(namaste|namaskar)\b/g,'hi'],[/\b(shukriya|dhanyavaad)\b/g,'thanks'],[/\b(resume|cv)\s+(bhejo|dikhao|chahiye)\b/g,'show cv'],[/\b(kaise|kis tarah)\b/g,'how does'],[/\b(kaam|karta|karti|hota|hoti)\b/g,'work'],[/\b(dikhao|bhejo)\b/g,'show'],[/\b(batao|bataye)\b/g,'tell me about'],[/\b(naukri|job|hire karna)\b/g,'hiring'],[/\b(dukaan|dukan|vyapar)\b/g,'shop'],[/\b(madad|help karo)\b/g,'help me'],[/\b(sawal|sawaal)\b/g,'questions'],[/\b(padhai|college)\b/g,'education'],[/\b(tajurba|anubhav)\b/g,'experience'],[/\b(projects? ke baare mein)\b/g,'projects'],[/\b(hisab|hisaab)\b/g,'billing'],[/\b(daam|keemat)\b/g,'pricing']];
 if(hinglish){for(const [from,to] of substitutions)q=q.replace(from,to);const devanagari=[[/नमस्ते|नमस्कार/g,' hi '],[/रिज्यूमे|सीवी/g,' cv '],[/प्रोजेक्ट/g,' projects '],[/कौशल|स्किल/g,' skills '],[/अनुभव/g,' experience '],[/बिजनेस|व्यापार|दुकान/g,' business '],[/कैसे/g,' how does '],[/काम/g,' work '],[/संपर्क/g,' contact ']];let translated=original;for(const [from,to] of devanagari)translated=translated.replace(from,to);if(/[\u0900-\u097f]/.test(original))q+=' '+norm(translated)}
 q=q.replace(/\b(automating|automation of)\b/g,'automate').replace(/\b(shipment cost|shipping cost|courier fee|courier charge)\b/g,'delivery fee').replace(/\b(inbox overwhelm|support inbox)\b/g,'customer support').replace(/\b(repetitive queries|common queries)\b/g,'repeated questions');
 state.turn++;
 const navText=/\b(open|go to|take me to|navigate|show me|where is|dikhao)\b/.test(q);
 if(/\b(playground|sandbox|dashboard|quick workflow|decision dashboard)\b/.test(q)){return{text:'You can explore Rithik’s three interactive Python demos in the Automation Lab, or browse the project section for their descriptions and source links.',links:[['Automation Lab',lab],['Projects section','#projects']],suggestions:['Explain order verification','Show me the projects']}}
 if(navText&&/\b(skills section|experience section|about section|contact section|projects section)\b/.test(q)){const section=q.match(/\b(skills|experience|about|contact|projects) section\b/)[1];return{text:'Here is that section of Rithik’s portfolio.',links:[['Open '+section,'#'+section]],suggestions:['Show me his CV','Explore projects']}}
 if(hinglish&&/^(hi|hello|hey|hi ji)$/.test(q)){return{text:'Namaste! Main Rithik ke portfolio, skills, projects aur CV mein aapki madad kar sakta hoon. Aap kya explore karna chahenge?',links:[],suggestions:['Rithik ke projects batao','CV dikhao','I own a business']}}
 if(!q)return{text:'What would you like to know about Rithik or his projects?',links:[],suggestions:['Explore projects','View résumé']};
 const score=Object.fromEntries(Object.entries(intents).map(([k,v])=>[k,matchScore(q,v).score]));
 const scored=project.map(p=>({p,...matchScore(q,p.terms)})).sort((a,b)=>b.score-a.score);
 let ps=scored.filter(r=>r.score>=2).map(r=>r.p);
 const rs=records.map(r=>({r,...matchScore(q,r.terms)})).sort((a,b)=>b.score-a.score).filter(x=>x.score>=2);
 const follow=/^(yes|sure|okay|ok|more|go on|tell me more|what else|how|why|explain|show me|what about it|show me the demo|show me the source|view source code|open demo|and then|can you elaborate|can you explain it|how does that work|does it|can it|what are the results|what are the limitations|what are its limitations)\b/.test(q)||/\b(it|its|that one|this one|the same|that project|that workflow|this workflow|the project|that demo)\b/.test(q);
 const choice=q.match(/\b(first|second|third|1|2|3)\b/);
 if(choice&&(state.lastIntent==='demos'||state.lastIntent==='compare'||/\b(project|one|demo)\b/.test(q)))ps=[project[ordinal[choice[1]]]];
 if(!ps.length&&follow&&state.lastProject&&!/\b(all|three|list|other|another)\b/.test(q)&&score.pricing===0&&score.resume===0&&score.unknown===0&&(!rs.length||score.technical>=2||score.results>=2||score.limits>=2))ps=[project.find(p=>p.id===state.lastProject)];
 if(score.business>=2)state.role='business';
 if(/\b(recruiter|recruit|hiring|hire|candidate|recruitment)\b/.test(q))state.role='recruiter';
 let texts=[],links=[],suggestions=[],topic='';
 const add=(text,l=[])=>{texts.push(text);links.push(...l)};
 const addProject=(p,mode)=>{state.lastProject=p.id;state.lastTopics.push(p.id);topic='project';
  if(mode==='recommend'){add('For that problem, I’d recommend '+p.title+'. The existing demo aims to '+p.goal+'. '+p.suggestion,projectLinks(p));suggestions.push('How does it work?','Show me the demo');}
  else if(mode==='limits'){add(p.title+': '+p.limit+' '+p.method,projectLinks(p));suggestions.push('Can I see an example?','View source code')}
  else if(mode==='results'){add('Here’s what you can verify in '+p.title+': '+p.proof+' '+p.limit,projectLinks(p));suggestions.push('How does it work?','Open demo')}
  else if(mode==='technical'){add(p.title+' works like this: '+p.method+' '+p.proof,projectLinks(p));suggestions.push('What are its limitations?','Show me the source')}
  else if(mode==='source'){add('Here are the working demonstration and source repository for '+p.title+'.',projectLinks(p));suggestions.push('How does it work?','What does it solve?')}
  else{add(p.title+' is designed to '+p.goal+'. '+p.method,projectLinks(p));suggestions.push('Show me an example','What are its limitations?')}
 };
 const isGreeting=score.greeting>0&&q.split(' ').length<=3;
 if(isGreeting){const greets=['Hi! I’m here to help you explore Rithik’s work. Are you looking for an engineer, an automation idea, or a project demo?','Hello! Happy to help. I can explain Rithik’s background, compare his projects, or guide you to his résumé.','Hey! Welcome. Tell me what you’re interested in — technical work, hiring, or automating a business process.'];add(greets[(state.seen.greeting||0)%greets.length]);topic='greeting';suggestions=['I’m a recruiter','I run a business','Show me the projects']}
 else if(score.unknown>=2&&!ps.length&&score.resume===0&&score.contact===0){add('I don’t have verified information about that detail. Rather than guess, I’d recommend checking the résumé or contacting Rithik directly.',[['Résumé',cv],['Contact Rithik',email]]);topic='unknown'}
 else if(score.pricing>=3&&(/\b(you|he|rithik|service|hiring|building|hourly|salary)\b/.test(q)||!ps.length)){add('Rithik’s portfolio does not publish rates or a pricing schedule. The cost of a real automation project would depend on the workflow, integrations, volume, and review requirements. You can discuss your requirements directly with him.',[['Email Rithik',email],['LinkedIn',linkedin]]);topic='pricing';suggestions=['Explore automation projects','Contact Rithik']}
 else if(score.compare>=2&&(ps.length>=2||(!ps.length&&score.demos>=2)||q.includes('difference'))){const list=ps.length>=2?ps:project;add('These projects solve different parts of a business workflow:\n'+list.map(p=>'• '+p.title+' — '+p.goal+'.').join('\n')+'\n\nIf you tell me your biggest bottleneck, I can recommend a starting point.',list.map(p=>[p.title,p.demo]));topic='compare';suggestions=['Order processing','Customer support','Product questions']}
 else if(ps.length&&!(score.resume>=2&&ps.length===1&&scored[0].score<2)){
  const mode=score.source>=2&&!score.technical?'source':score.results>=2?'results':score.technical>=2?'technical':score.limits>=2&&/\b(can|does|actually|real|limitations|production|integrate|send)\b/.test(q)?'limits':follow&&!score.demos?'technical':state.role==='business'?'recommend':'summary';
  const limit=ps.length>1&&/\b(and|both|compare|versus|vs)\b/.test(q)?Math.min(2,ps.length):1;
  for(const p of ps.slice(0,limit))addProject(p,mode);
 }else if(score.business>=2){topic='business';state.role='business';add('I’d begin with the repetitive task that consumes the most time. Rithik’s projects demonstrate three starting points: '+project.map(p=>p.short).join(', ')+'. These are sample implementations, not a promise of a ready-made integration for your business. Which area is the biggest bottleneck for you?', [['Automation Lab',lab]]);suggestions=['Checking deliveries and fees','Handling customer emails','Answering repeated questions']}
 else if(score.demos>=2||score.compare>=2){topic='demos';add('There are three interactive demos you can try without installing anything:\n'+project.map(p=>'• '+p.title+' — '+p.goal+'.').join('\n')+'\n\nWhich workflow is most relevant to you?',project.map(p=>[p.title,p.demo]));suggestions=['First project','Second project','Third project']}
 else if(rs.length){topic='profile';const selected=rs.filter(x=>x.score>=rs[0].score*.58).slice(0,3);
  if(state.role==='recruiter'&&selected.length<2){const ex=records.find(r=>r.id==='experience');if(!selected.some(x=>x.r.id==='experience'))selected.push({r:ex})}
  add(selected.map(x=>x.r.text).join('\n\n'),selected.flatMap(x=>x.r.links));suggestions=state.role==='recruiter'?['Show me his CV','What are his technical projects?','Is he available remotely?']:['View résumé','Explore technical projects']}
 else if(score.thanks>=2){topic='thanks';add(['You’re welcome! What else would you like to explore?','Happy to help. Feel free to ask about another project or Rithik’s background.'][(state.seen.thanks||0)%2]);suggestions=['Show me the projects','Contact Rithik']}
 // Independent requests may be answered together; e.g. a recruiter asking for skills and CV.
 if(score.resume>=2){add(texts.length?'Here is his résumé as well.':'Certainly — this is Rithik’s verified résumé link.',[['View résumé PDF',cv]]);if(!topic)topic='resume';suggestions.push('What experience does he have?','Show technical projects')}
 if(score.source>=2&&!ps.length){add('You can review his GitHub profile and the source repositories here:',[['GitHub profile',github],...project.map(p=>[p.title,p.repo])]);if(!topic)topic='source'}
 if(score.contact>=2&&(!ps.length||/\b(contact|linkedin|reach out|get in touch|talk to|schedule|meeting|rithik|him)\b/.test(q))){add('For a real interview, project enquiry or discussion, reach Rithik directly:',[['Email Rithik',email],['LinkedIn',linkedin]]);if(!topic)topic='contact'}
 if(!texts.length){topic='clarify';const last=state.lastProject&&project.find(p=>p.id===state.lastProject);add(state.role==='business'?'I can help map a business problem to a relevant demonstrated workflow, but I need a little more detail. What input comes in, what decision needs to happen, and what should the output be?':last?'I’m not sure that detail is covered by the portfolio. If you mean '+last.title+', I can explain the implementation, sample results or limitations. Otherwise tell me which topic you mean.':'I don’t have a verified answer to that question. I can explain Rithik’s background, projects, technical skills or relevant automation ideas. What would you like to explore?');suggestions=['Explore projects','View résumé','Contact Rithik']}
 state.lastIntent=topic;state.seen[topic]=(state.seen[topic]||0)+1;
 const seen=new Set();links=links.filter(l=>!seen.has(l[1])&&seen.add(l[1]));
 let answer=texts.join('\n\n');
 if(hinglish&&topic==='resume')answer='Bilkul — yeh Rithik ka verified résumé link hai.';
 else if(hinglish&&topic==='clarify')answer='Is sawaal ka verified jawab mere paas nahi hai. Aap Rithik ke projects, skills, experience ya CV ke baare mein pooch sakte hain. Aap kis baare mein jaanana chahenge?';
 else if(hinglish&&topic==='thanks')answer='Aapka swagat hai! Aur kya jaanana chahenge?';
 else if(hinglish)answer='Bilkul! Yeh Rithik ke portfolio se relevant information hai:\n\n'+answer;
 return{text:answer,links,suggestions:unique(suggestions).slice(0,3)};
}
return{reply,reset(){state={lastProject:null,role:null,lastIntent:null,turn:0,seen:{},lastTopics:[]}}};
}
// Authoritative knowledge used in the local generative model's prompt.
function grounding(){return [
 "Rithik's contact and links are supplied by the application, not generated by the model.",
 ...records.map(r=>r.text),
 ...project.map(p=>p.title+": Purpose: "+p.goal+". Implementation: "+p.method+" Evidence: "+p.proof+" Limitations: "+p.limit+" Possible extension (not an existing feature): "+p.suggestion),
 "Pricing, salary, age, phone number, client list, certifications and specific dates of availability are not documented. Ask visitors to contact Rithik for an engagement or pricing discussion."
].join("\n");}
return{create,grounding};
});
