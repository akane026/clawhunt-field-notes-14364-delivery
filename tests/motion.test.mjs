import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pose,ease,clamp,detailOpacity,pageIntent,motionSegments} from '../reference/motion.mjs';
const spec=JSON.parse(fs.readFileSync(new URL('../inputs/motion-spec.json',import.meta.url)));
const expected=JSON.parse(fs.readFileSync(new URL('../inputs/keyframe-expected.json',import.meta.url)));
for(const mode of ['desktop','mobile']) {
  for (const ms of [0,400,1000]) {
    test(mode+' reference keyframe '+ms+'ms',()=>{
      const actual=pose(spec,mode,ms/1000);
      for (const key of ['back','front','detail']) {
        for (let i=0;i<3;i++)assert.ok(Math.abs(actual[key][i]-expected[mode][ms][key][i])<.001,`${key} axis ${i}`);
      }
    });
  }
}
test('bounded symmetric easing is monotone',()=>{
 assert.equal(clamp(-1),0);assert.equal(clamp(2),1);
 let prev=0;for(let i=0;i<=100;i++){const v=ease(i/100);assert.ok(v>=prev);assert.ok(Math.abs(v+ease(1-i/100)-1)<1e-12);prev=v;}
});
test('open and close proportional duration from scrub',()=>{
 assert.deepEqual(motionSegments({route:0,progress:.4},0,true),[{kind:'move',to:1,duration:600}]);
 assert.deepEqual(motionSegments({route:0,progress:.4},0,false),[{kind:'move',to:0,duration:400}]);
});
test('routes close outgoing before changing content',()=>{
 assert.deepEqual(motionSegments({route:0,progress:1},2,true),[{kind:'move',to:0,duration:1000},{kind:'route',route:2},{kind:'move',to:1,duration:1000}]);
 assert.deepEqual(motionSegments({route:0,progress:0},2,false),[{kind:'route',route:2}]);
});
test('reduced motion reaches same target without time',()=>{
 assert.deepEqual(motionSegments({route:0,progress:1},2,true,true),[{kind:'move',to:0,duration:0},{kind:'route',route:2},{kind:'move',to:1,duration:0}]);
});
test('wrap and rapid target accumulation',()=>{
 assert.equal(pageIntent(2,1),0);assert.equal(pageIntent(0,-1),2);
 let target=0;for(let n=0;n<5;n++)target=pageIntent(target,1);assert.equal(target,2);
});
test('detail content only fully visible toward open',()=>{
 assert.equal(detailOpacity(0),0);assert.equal(detailOpacity(1),1);assert.ok(detailOpacity(.4)>.4&&detailOpacity(.4)<.5);
});
test('actual asset copies and reference frames exist',()=>{
 for(const f of ['coast.svg','pines.svg','ridge.svg','motion-spec.json']){
  assert.equal(fs.readFileSync(new URL('../inputs/'+f,import.meta.url),'utf8'),fs.readFileSync(new URL('../reference/assets/'+f,import.meta.url),'utf8'));
 }
 for(const mode of ['desktop','mobile'])for(const ms of ['0000','0400','1000'])assert.ok(fs.statSync(new URL('../inputs/frame-'+mode+'-'+ms+'.svg',import.meta.url)).size>1000);
});
