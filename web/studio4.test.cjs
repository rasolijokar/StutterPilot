// Run with node web/studio4.test.cjs
const assert=require('node:assert/strict');
const audit=require('./compare.js');
const sample=require('./sample.json');
const results=require(require('node:fs').existsSync(__dirname+'/StutterPilot_results.json')?'./StutterPilot_results.json':'../results/StutterPilot_results.json');
assert.deepEqual(audit.count(sample),{paired:5,checks:[[2,1,2],[1,0,2]]});
assert.equal(audit.count([{text:'um',pilot:'um'}]).paired,0);
assert.equal(audit.count([{ref:'um',text:'um'}]).paired,0);
assert.deepEqual(audit.count([{ref:'We could, WE could, uh.',text:'we could um',pilot:'We could we could uh'}]).checks,[[1,0,1],[1,0,1]]);
assert.deepEqual(audit.count([{ref:'I I, um',text:'',pilot:''}]).checks,[[0,0,1],[0,0,1]]);
assert.equal(audit.closest([{p:null}],results.thresholds),null);
assert.equal(audit.closest(sample,results.thresholds).k,3);
assert.equal(audit.closest(sample,results.thresholds).i,0);
for(const method of ['guest_calibrated','guest_thresholded']){
 for(const min of [1,8,15]){
   const g=results[method][min];
   for(const key of ['ICC_A1','reference_mean','model_mean']){
     const [v,l,h]=g[key];
     assert.ok(0<=l&&l<=v&&v<=h&&h<=(key==='ICC_A1'?1:100));
   }
 }
}
console.log('Passed paired-window checks, pattern matching, score margins and chart ranges.');
