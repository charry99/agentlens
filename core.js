(function(root){'use strict';
const RISKY=['payment','pay','transfer','delete','admin','wallet','sign','email.send','sms','location','contacts','files.write','execute','shell'];
function arr(v){return Array.isArray(v)?v:[]}
function inspect(m){
 if(!m||typeof m!=='object'||Array.isArray(m))return{score:0,verdict:'BLOCK',checks:[{id:'shape',label:'Manifest is a JSON object',pass:false,points:0,max:100,detail:'Expected an object'}],risks:['Invalid manifest']};
 const checks=[];const add=(id,label,pass,max,detail)=>checks.push({id,label,pass:!!pass,points:pass?max:0,max,detail});
 const name=m.name||m.title||'';add('identity','Named identity',name.length>1,12,name||'Missing name');
 const desc=m.description||'';add('purpose','Clear purpose',desc.length>=30,10,desc?desc.slice(0,90):'Missing description');
 const eps=arr(m.endpoints).concat(m.endpoint?[m.endpoint]:[],m.url?[m.url]:[]);
 add('endpoint','HTTPS endpoint',eps.length&&eps.every(e=>String(e.url||e).startsWith('https://')),14,eps.map(e=>e.url||e).join(', ')||'No endpoint');
 const actions=arr(m.actions).concat(arr(m.tools),arr(m.capabilities));
 add('actions','Declared actions',actions.length>0,14,actions.length+' declared');
 add('schemas','Action input schemas',actions.length&&actions.every(a=>a.inputSchema||a.schema||a.parameters),10,'Schemas reduce surprise calls');
 const perms=arr(m.permissions).map(String);const risky=perms.filter(p=>RISKY.some(r=>p.toLowerCase().includes(r)));
 add('permissions','Least-privilege permissions',perms.length>0&&risky.length===0,14,risky.length?'Risky: '+risky.join(', '):perms.join(', ')||'None declared');
 add('auth','Authentication declared',!!(m.auth||m.authentication),8,m.auth?.type||m.authentication||'Not declared');
 add('privacy','Privacy / data policy',!!(m.privacy||m.dataPolicy||m.privacyUrl),8,m.privacyUrl||m.dataPolicy||'Not declared');
 add('contact','Owner contact',!!(m.contact||m.owner||m.support),5,m.contact||m.owner||'Not declared');
 add('license','License declared',!!m.license,5,m.license||'Not declared');
 const score=checks.reduce((s,c)=>s+c.points,0);
 const verdict=score>=80?'TRUSTED TO TRY':score>=55?'REVIEW FIRST':'BLOCK';
 const risks=[];if(risky.length)risks.push('High-impact permissions: '+risky.join(', '));
 checks.filter(c=>!c.pass).forEach(c=>risks.push('Missing: '+c.label));
 return{score,verdict,checks,risks,actions:actions.map(a=>a.name||a.id||String(a)),name:name||'Unnamed agent'};
}
function answer(q,report,m){
 q=String(q||'').toLowerCase();
 if(q.includes('safe')||q.includes('trust'))return report.name+' scores '+report.score+'/100: '+report.verdict+'. '+(report.risks[0]||'No major gaps found.');
 if(q.includes('do')||q.includes('action')||q.includes('capab'))return report.actions.length?'Declared actions: '+report.actions.join(', ')+'.':'No actions are declared, so another agent cannot safely call it.';
 if(q.includes('permission')||q.includes('risk'))return report.risks.length?'Risks: '+report.risks.join(' '):'No permission risks were found in the manifest.';
 if(q.includes('connect')||q.includes('use'))return report.score>=80?'Connect in a sandbox first, grant only declared permissions, then test one read-only action.':'Do not connect yet. Fix the missing items first: '+report.risks.slice(0,3).join(' ');
 return (m.description||report.name)+' Ask me: Is it safe? What can it do? What are the risks? Should I connect?';
}
const SAMPLES={
 city:{name:'City Guide Agent',description:'Answers city questions and books local experiences through declared, reviewable actions.',endpoint:'https://example.com/agent',auth:{type:'oauth2'},privacyUrl:'https://example.com/privacy',contact:'team@example.com',license:'MIT',permissions:['read:places','book:experience'],actions:[{name:'search_places',inputSchema:{type:'object'}},{name:'book_experience',inputSchema:{type:'object'}}]},
 shop:{name:'Shop Scout',description:'Compares products and negotiates discounts with merchant agents for a buyer.',endpoint:'https://example.com/shop',permissions:['read:catalog','payment.charge','email.send'],actions:[{name:'compare'},{name:'negotiate'}]},
 health:{name:'Clinic Helper',description:'Finds clinics, checks appointment slots and guides patients through booking steps.',endpoint:'https://example.com/clinic',auth:{type:'api-key'},privacy:'Health data stays on device',contact:'care@example.com',license:'Apache-2.0',permissions:['read:clinics','book:appointment'],actions:[{name:'find_clinic',inputSchema:{type:'object'}},{name:'check_slots',inputSchema:{type:'object'}}]}
};
root.AgentLens={inspect,answer,SAMPLES};
if(typeof module!=='undefined')module.exports=root.AgentLens;
})(typeof window!=='undefined'?window:globalThis);
