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
assert.equal(rate(log[3],0),null);
const s=stats(log,0,'satisfaction');
assert.deepEqual([s.avg,s.sd,s.averageRating,s.rated.length],[null,null,4,2]);
assert.deepEqual([s.reported.length,s.voiced.length,s.moments.length,s.moments[0].i],[2,1,1,0]);
assert.equal(stats([a,b,c],0,'effort').avg,null);
assert.equal(stats([a,b,c],0,'effort').averageRating,0);
const file={format:'SP-log-v2',model:'v3',sessions:log};
assert.deepEqual(merge(log,file),log);
assert.deepEqual(merge([],JSON.parse(JSON.stringify(file))),log);
assert.equal(clean({...base,next:0}).next,0);
for(let bad of [base,{...a,next:7},{...a,message:'yes'},{...a,effort:-1},{...a,discomfort:11},{...a,c:15},{...a,date:'2026-02-31T10:10'},{...legacy,n:0},{...legacy,counts:[4,1,1,0,0,0]}]){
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
const {week,group,summarize,compareGroups}=require('./patterns.js');
const thresholds=[.78,.79,.83,.7,.77];
const sums=summarize([{p:[.78,.1,.9,0,0]},{p:[0,.1,0,0,.8]},{p:null},{p:[NaN,0,0,0,0]}],thresholds);
assert.deepEqual(sums,{n:2,counts:[1,1,0,1,0,1]});
assert.equal(summarize([{p:null}],thresholds),null);
assert.equal(week('2027-01-03T23:59'),'2026-12-28');
assert.equal(week('2027-01-04T00:00'),'2027-01-04');
const x=clean({...base,...sums,c:10,avoid:0,comfort:10});
const y=clean({...base,c:10,n:1,counts:[1,1,0,0,0,0]});
const z=clean({...base,c:10,comfort:0,avoid:1});
assert.equal(clean({...base,avoid:0}).avoid,0);
assert.throws(()=>clean({...base,avoid:2}));
assert.throws(()=>clean({...base,comfort:-1}));
assert.deepEqual(group([x,y,z],'week','comfort',0),[{title:'2026-12-14',total:3,averageRating:5,avg:null,n:2,m:0}]);
assert.equal(group([x,y,z],'day','effort',1)[0].averageRating,null);
assert.equal(group([x,y,z],'situation','satisfaction',5)[0].avg,null);
assert.deepEqual(merge([],{format:'SP-log-v3',model:'v3',sessions:[x,y,z]}),[x,y,z]);
assert.match(compareGroups([x,y,z],'comfort',0,'test',true),/single pair/);
const long=clean({...x,n:6,counts:[3,3,0,0,0,1]});
assert.equal(rate(y,0),null);
assert.equal(rate({...long,n:5},0),60);
assert.equal(pairRule(y,long,0),'');
assert.deepEqual(group([long,x,y,z],'week','comfort',0),[{title:'2026-12-14',total:4,averageRating:20/3,avg:50,n:3,m:1}]);
const {timeline,remember}=require('./patterns.js');
remember(x,sums);
assert.deepEqual(timeline(x),[[true,false,true,false,false],[false,false,false,false,true],null,null]);
assert.equal(timeline(JSON.parse(JSON.stringify(x))),undefined);
assert.match(compareGroups([long,{...long,c:1},long,{...long,c:1},z],'comfort',0,'test',true),/50.0%/);
console.log('Situation summaries, missing data, event overlap, exports and Monday-based weeks passed.');
