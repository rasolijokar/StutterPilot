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
