'use strict';
const assert=require('node:assert/strict');
const {merge,clean,stats,rate}=require('./journal-data.js');
const base={c:1,date:'2026-12-20T09:00',n:null,counts:null};
const a=clean({...base,message:0,support:0,satisfaction:0,next:5});
const b=clean({...base,message:3,support:5,satisfaction:8});
const c=clean({...base,message:1,next:0,effort:0});
const legacy={...base,n:4,counts:[2,1,1,0,0,0],effort:2};
let log=merge([a,b,c],{format:'SP-log-v1',model:'v3',sessions:[legacy]});
assert.equal(rate(a,0),null);
assert.equal(rate(log[3],0),50);
const s=stats(log,0,'satisfaction');
assert.deepEqual([s.avg,s.sd,s.averageRating,s.rated.length],[50,null,4,2]);
assert.deepEqual([s.reported.length,s.voiced.length,s.moments.length,s.moments[0].i],[2,1,1,0]);
assert.equal(stats([a,b,c],0,'effort').avg,null);
assert.equal(stats([a,b,c],0,'effort').averageRating,0);
const file={format:'SP-log-v2',model:'v3',sessions:log};
assert.deepEqual(merge(log,file),log);
assert.deepEqual(merge([],JSON.parse(JSON.stringify(file))),log);
assert.equal(clean({...base,next:0}).next,0);
for(let bad of [base,{...a,next:7},{...a,message:'yes'},{...a,effort:-1},{...a,discomfort:11},{...a,c:10},{...a,date:'2026-02-31T10:10'},{...legacy,n:0},{...legacy,counts:[4,1,1,0,0,0]}]){
 assert.throws(()=>merge(log,{...file,sessions:[bad]}))
}
assert.throws(()=>merge(log,{...file,sessions:Array(501).fill(a)}));
assert.equal(log.length,4);
console.log('Journal checks passed for missing values, optional requests, audio denominators, silences by choice and imports.');

const {wilson,pairRule,sampling,personal,order}=require('./journal-data.js');
assert.deepEqual(wilson(3,16).map(v=>+v.toFixed(1)),[6.6,43]);
assert.deepEqual(wilson(6,12).map(v=>+v.toFixed(1)),[25.4,74.6]);
assert.equal(wilson(0,18)[0],0);
assert.equal(wilson(18,18)[1],100);
const moment=(k,n,satisfaction)=>({n,counts:[k],satisfaction});
assert.equal(pairRule(moment(3,16,5),moment(6,12,9),0),'overlap');
assert.equal(pairRule(moment(1,18,5),moment(15,18,9),0),'concordant');
assert.equal(pairRule(moment(1,18,9),moment(15,18,5),0),'');
assert.equal(pairRule(a,moment(15,18,5),0),'');
assert.equal(order.at(-1),5);
assert.equal(personal({listenerMessage:'<b>hello</b>'}),'<b>hello</b>');
assert.throws(()=>personal({listenerMessage:'x'.repeat(201)}));
// Binomial quantiles and absolute differences checked independently with SciPy.
for(const [p,n,m,one,pooled,gap] of [[.5,10,2,[2,8],[6,14],5],[.05,5,1,[0,1],[0,1],2],[.6,20,30,[8,16],[336,383],7],[.3,15,7,[1,8],[23,41],6],[.05,20,30,[0,3],[20,41],4]]){
 assert.deepEqual(sampling(p,n,m),{one,pooled,gap})
}
console.log('Wilson, pair prompts, messages and sampling checks passed.');
