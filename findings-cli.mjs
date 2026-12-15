import {generateKeyPairSync,createPrivateKey} from 'node:crypto';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {resolve,dirname,basename} from 'node:path';
import {append,empty,encodeKey,publisher,snapshot} from './findings.mjs';
const json=p=>{if(statSync(p).size>256000)throw Error('file exceeds size cap');return JSON.parse(readFileSync(p,'utf8'))};
const write=(p,value)=>writeFileSync(p,JSON.stringify(value,null,2)+'\n');
const [action,a,b,c]=process.argv.slice(2);
try{
 if(action==='init'){
  if(!a||!b)throw Error('init PRIVATE_KEY NEW_FEED');
  const {privateKey,publicKey}=generateKeyPairSync('ed25519');
  writeFileSync(a,privateKey.export({format:'pem',type:'pkcs8'}),{mode:0o600,flag:'wx'});
  const feed=empty(encodeKey(publicKey));
  writeFileSync(b,JSON.stringify(feed,null,2)+'\n',{flag:'wx'});
  console.log(publisher(feed.key));
 }else if(action==='append'){
  if(!a||!b||!c)throw Error('append PRIVATE_KEY FEED DRAFT');
  const published=append(json(b),createPrivateKey(readFileSync(a)),json(c));
  write(b,published);
  console.log(snapshot([{label:'local',pin:publisher(published.key),feed:published}]).records.at(-1).id);
 }else if(action==='index'){
  if(!a||!b)throw Error('index ROSTER OUTPUT [PREVIOUS_SNAPSHOT]');
  const roster=json(a);
  if(!Array.isArray(roster)||roster.length>12)throw Error('invalid roster');
  const inputs=roster.map(r=>{
   if(typeof r.file!=='string'||basename(r.file)!==r.file||!/^[-a-z0-9]+\.json$/.test(r.file))throw Error('feed must be a sibling JSON file');
   return {label:r.label,pin:r.pin,feed:json(resolve(dirname(a),r.file))};
  });
  write(b,snapshot(inputs,c?json(c).feeds:{}));
 }else throw Error('expected init, append, or index');
}catch(e){console.error(e.message);process.exitCode=1;}
