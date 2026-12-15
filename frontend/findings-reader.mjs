const list=document.querySelector('#signed-list');
const el=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n};
try {
 const reply=await fetch(new URL('findings-index.json',document.baseURI),{credentials:'omit'});
 if(!reply.ok)throw Error();
 const {feeds,records}=await reply.json();
 const byId=new Map(records.map(r=>[r.id,r]));
 for(const r of records){
  const a=el('article','');a.className='thread';a.id=r.id;
  const status=r.kind==='withdrawal'?'Withdrawal':r.live?r.kind:'Superseded';
  a.append(el('p',status+' / '+feeds[r.publisher].label),el('h3',r.summary),el('p',r.limits),el('p','Record '+r.id));
  if(r.target){const t=byId.get(r.target);if(t){const l=el('a','Related record: '+t.summary);l.href='#'+t.id;a.append(l)}else a.append(el('p','Referenced record not in this index: '+r.target))}
  for(const s of r.sources){let url;try{url=new URL(s.url)}catch{continue}if(url.protocol!=='https:'||url.username||url.password)continue;const l=el('a',s.locator+' · '+url.hostname);l.href=url.href;l.rel='noreferrer noopener';a.append(el('br',''),l)}
  list.append(a);
 }
 if(!records.length)list.append(el('p','No feeds indexed yet.'));
} catch {list.append(el('p','The index is unavailable. Try the JSON link below.'));}
