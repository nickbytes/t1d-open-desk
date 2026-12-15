import {createHash, createPublicKey, sign, verify} from 'node:crypto';
const VERSION='open-desk/findings-v0';
const hash=s=>createHash('sha256').update(s).digest('hex');
const id=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const bounded=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n&&!/[\x00-\x1f\x7f]/.test(x)&&x.isWellFormed();
const exact=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
const reject=m=>{throw new Error(m)};
const utf=x=>Buffer.from(JSON.stringify(x),'utf8');
function keyOf(k){
 if(typeof k!=='string'||!/^[A-Za-z0-9_-]{59}$/.test(k)) reject('invalid publisher key');
 const der=Buffer.from(k,'base64url');
 if(der.toString('base64url')!==k) reject('invalid key encoding');
 const key=createPublicKey({key:der,format:'der',type:'spki'});
 if(key.asymmetricKeyType!=='ed25519'||!key.export({format:'der',type:'spki'}).equals(der)) reject('invalid key');
 return key;
}
export const publisher=k=>hash(keyOf(k).export({format:'der',type:'spki'}));
export const encodeKey=k=>k.export({format:'der',type:'spki'}).toString('base64url');
function canonical(c){
 if(!exact(c,['url','locator'])||!bounded(c.url,350)||!bounded(c.locator,120)) reject('invalid citation');
 const url=new URL(c.url);
 if(url.protocol!=='https:'||url.username||url.password||url.href!==c.url) reject('citation must be canonical HTTPS');
 return [c.url,c.locator];
}
function payload(key,e){
 if(!exact(e,['seq','prev','kind','target','summary','limits','sources','signature'])
 ||!Number.isSafeInteger(e.seq)||e.seq<1||!(e.prev===null||id(e.prev))
 ||!['finding','challenge','correction','withdrawal'].includes(e.kind)
 ||!(e.kind==='finding'?e.target===null:id(e.target))
 ||!bounded(e.summary,360)||!bounded(e.limits,260)||!Array.isArray(e.sources)||e.sources.length>4||(e.kind!=='withdrawal'&&e.sources.length<1)) reject('invalid record');
 return utf([VERSION,key,e.seq,e.prev,e.kind,e.target,e.summary,e.limits,e.sources.map(canonical)]);
}
export function append(feed,privateKey,draft){
 const history=readFeed(feed);
 const record={...draft,seq:history.length+1,prev:history.at(-1)?.id??null,signature:''};
 record.signature=sign(null,payload(feed.key,record),privateKey).toString('base64url');
 const next={...feed,records:[...feed.records,record]};
 readFeed(next);
 return next;
}
export function readFeed(feed,expected){
 if(!exact(feed,['version','key','records'])||feed.version!==VERSION||!Array.isArray(feed.records)||feed.records.length>128||Buffer.byteLength(JSON.stringify(feed))>256000) reject('invalid feed');
 const pub=publisher(feed.key), key=keyOf(feed.key);
 if(expected&&pub!==expected) reject('publisher key mismatch');
 let prev=null;
 const own=new Map();
 return feed.records.map((e,i)=>{
 const msg=payload(feed.key,e);
 if(e.seq!==i+1||e.prev!==prev) reject('broken history');
 if(typeof e.signature!=='string'||!/^[A-Za-z0-9_-]{86}$/.test(e.signature)) reject('malformed signature');
 const sig=Buffer.from(e.signature,'base64url');
 if(sig.toString('base64url')!==e.signature||!verify(null,msg,key,sig)) reject('invalid signature');
 if(['correction','withdrawal'].includes(e.kind)&&!own.get(e.target)?.live) reject('revision must target a current record of this publisher');
 if(['correction','withdrawal'].includes(e.kind)) own.get(e.target).live=false;
 const record={...e,publisher:pub,id:hash(msg),live:e.kind!=='withdrawal'};
 prev=record.id; own.set(prev,record);
 return record;
 });
}
export function empty(key){keyOf(key);return {version:VERSION,key,records:[]}}
export function snapshot(inputs,prior={}){
 if(!Array.isArray(inputs)||inputs.length>12) reject('invalid roster size');
 const feeds={}, records=[];
 for(const {feed,pin,label} of inputs){
 if(!id(pin)||!bounded(label,64)||Object.hasOwn(feeds,pin)) reject('bad roster entry');
 const entries=readFeed(feed,pin), previous=prior[pin];
 if(previous&&(entries.length<previous.seq||(previous.seq>0&&entries[previous.seq-1]?.id!==previous.head))) reject('publisher history changed');
 feeds[pin]={label,seq:entries.length,head:entries.at(-1)?.id??null};
 records.push(...entries);
 }
 return {version:VERSION,feeds,records};
}
