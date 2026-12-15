import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {append,empty,encodeKey,publisher,readFeed,snapshot} from './findings.mjs';
const node=()=>{const pair=generateKeyPairSync('ed25519');const feed=empty(encodeKey(pair.publicKey));return {pair,feed,pin:publisher(feed.key)}};
const finding={kind:'finding',target:null,summary:'Synthetic source A and B have the same registry identifier.',limits:'Metadata example only.',sources:[{url:'https://example.org/source-a',locator:'registry identifier'}]};
const add=(n,d=finding,f=n.feed)=>append(f,n.pair.privateKey,d);
const index=(n,f=n.feed,prior)=>snapshot([{label:'Publisher',pin:n.pin,feed:f}],prior);
test('two independent feeds can link a challenge without central accounts',()=>{
 const a=node(),b=node(), first=add(a),id=readFeed(first)[0].id;
 const challenge=add(b,{...finding,kind:'challenge',target:id});
 const s=snapshot([{label:'A',pin:a.pin,feed:first},{label:'B',pin:b.pin,feed:challenge}]);
 assert.equal(s.records[1].target,s.records[0].id);
 assert.notEqual(s.records[0].publisher,s.records[1].publisher);
});
test('tampering, key substitution, and unsafe citation schemes are rejected',()=>{
 const a=node(),b=node(), f=add(a);f.records[0].summary+=' modified';
 assert.throws(()=>index(a,f),/signature/);assert.throws(()=>index(a,add(b)),/key mismatch/);
 assert.throws(()=>add(a,{...finding,sources:[{url:'javascript:alert(1)',locator:'text'}]}),/HTTPS/);
});
test('publisher can correct and withdraw own finding without erasing history',()=>{
 const a=node(), b=node(), f=add(a), id=readFeed(f)[0].id;
 assert.throws(()=>add(b,{...finding,kind:'correction',target:id}),/this publisher/);
 const revised=add(a,{...finding,kind:'correction',target:id,summary:'Corrected metadata.'},f);
 const w=add(a,{...finding,kind:'withdrawal',target:readFeed(revised)[1].id,sources:[]},revised);
 assert.deepEqual(readFeed(w).map(x=>x.live),[false,false,false]);
});
test('previous manifest rejects rollbacks and divergent histories',()=>{
 const a=node(),f=add(a),prior=index(a,f).feeds;
 assert.throws(()=>index(a,a.feed,prior),/history changed/);
 assert.throws(()=>index(a,add(a,{...finding,summary:'Different history.'}),prior),/history changed/);
 assert.equal(index(a,add(a,finding,f),prior).records.length,2);
});
