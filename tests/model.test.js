import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {filterChips,cohortKey,rank,csv} from '../assets/model.js';
const chips=JSON.parse(readFileSync(new URL('../data/chips.json',import.meta.url)));const records=JSON.parse(readFileSync(new URL('../data/benchmarks.json',import.meta.url)));
test('catalog unique and references present',()=>{assert.equal(new Set(chips.map(c=>c.id)).size,chips.length);for(const c of chips){assert.ok(c.name&&c.vendor&&c.family&&c.category);assert.ok(Number.isInteger(c.year));assert.match(c.source,/^https:\/\//);}});
test('filters and CSV',()=>{assert.ok(filterChips(chips,{vendor:'AMD'}).every(c=>c.vendor==='AMD'));assert.equal(filterChips(chips,{query:'not-a-chip'}).length,0);assert.ok(csv(chips).startsWith('id,name,'));});
test('cohorts reject different versions and estimates',()=>{const a={suite:'synthetic',version:'1',workload:'test',unit:'points',backend:'cpu',aggregation:'median',configurationKey:'fixed',higherIsBetter:true,status:'measured',score:5};assert.deepEqual(rank([a,{...a,version:'2'},{...a,status:'estimated'},{...a,score:7}],cohortKey(a)).map(r=>r.score),[7,5]);});
test('published records have traceability',()=>{for(const r of records){assert.ok(chips.some(c=>c.id===r.chipId));for(const k of ['suite','version','workload','unit','backend','aggregation','configurationKey','sourceUrl','retrievedAt','license','status'])assert.ok(r[k],k);assert.equal(typeof r.higherIsBetter,'boolean');assert.ok(Number.isFinite(r.score)&&r.score>0);assert.equal(r.status,'measured');assert.ok(Number.isInteger(r.sampleCount)&&r.sampleCount>0);}});

import {parseSelection,shareURL,evolutionPoints} from '../assets/model.js';
test('share selection round trip, deduplicated and capped',()=>{const ids=chips.slice(0,5).map(c=>c.id);const u=shareURL('https://example.test/atlas/?q=a', [...ids,ids[0],'unknown']);assert.deepEqual(parseSelection(new URL(u).search,chips),ids.slice(0,4));assert.equal(new URL(u).searchParams.get('q'),'a');});
test('reference rows are not strict rankings',()=>{const refs=JSON.parse(readFileSync(new URL('../data/blender-reference.json',import.meta.url)));assert.ok(refs.length>0);assert.equal(evolutionPoints(refs,chips).length,refs.length);for(const r of refs){assert.equal(r.status,'reference-only');assert.ok(Number.isInteger(r.sampleCount)&&r.sampleCount>0);assert.ok(chips.some(c=>c.id===r.chipId));}assert.deepEqual(rank(refs,cohortKey(refs[0])),[]);});

import {chartDatasets,visibleChips,generationGroups,niceAxis,readChartState,chartURL} from '../assets/model.js';
test('chart datasets isolate reference and strict data',()=>{const refs=JSON.parse(readFileSync(new URL('../data/blender-reference.json',import.meta.url)));const sample={...refs[0],status:'measured',backend:'CUDA',configurationKey:'fixed',higherIsBetter:true};const d=chartDatasets([sample],refs);assert.equal(d.length,2);assert.equal(d[0].reference,true);assert.equal(d[0].rows.length,refs.length);assert.equal(d[1].reference,false);assert.equal(d[1].rows.length,1);assert.notEqual(d[0].id,d[1].id);});

import {datasetGroup,bestDatasetForChips} from '../assets/model.js';
test('dataset groups distinguish rendering, CPU and accelerator workloads',()=>{
  const cases=[
    ['reference:dataset:blender-5.3-gpu',[],'GPU'],
    ['blender-5.3-cpu',[],'CPU'],
    ['blender-4.3-apple-cpu',[],'CPU'],
    ['blender-4.0-intel',[],'CPU'],
    ['blender-5.3-intel-arc',[],'GPU'],
    ['blender-single-submission',[{backend:'CPU'}],'CPU'],
    ['blender-single-submission',[{backend:'CUDA'}],'GPU'],
    ['mlperf-inf-6.1-server-2xcpu',[],'CPU'],
    ['mlperf-inf-6.1-offline-8x',[],'Accelerator'],
    ['mlperf-inf-6.1-gpu',[],'Accelerator'],
    ['mlperf-inference-accelerator',[],'Accelerator'],
    ['submission',[{suite:'MLPerf Inference',acceleratorCount:8}],'Accelerator'],
    ['mixed',[{category:'Accelerator'},{category:'GPU'}],'GPU'],
  ];
  for(const [id,rows,group] of cases)assert.equal(datasetGroup({id,rows}),group,id);
  const [dataset]=chartDatasets([],['a','b','c'].map(chipId=>({chipId,status:'reference-only',score:1})),[
    {id:'a',category:'Accelerator'},{id:'b',category:'Accelerator'},{id:'c',category:'GPU'},
  ]);
  assert.equal(datasetGroup(dataset),'Accelerator');
});
test('dataset selection ranks coverage, preferred group and default datasets in order',()=>{
  const dataset=(id,...ids)=>({id,rows:ids.map(chipId=>({chipId}))});
  const gpu=dataset('reference:dataset:blender-5.3-gpu','a');
  const cpu=dataset('reference:dataset:blender-5.3-cpu','a');
  const mlperf=dataset('reference:dataset:mlperf-inf-6.1-server-8x','a');
  const other=dataset('blender-4.3-cpu','a','unmatched');
  const more=dataset('other-gpu','a','b');
  const list=[{id:'a'},{id:'b'}];
  assert.equal(bestDatasetForChips([cpu,more],list,'CPU'),more);
  assert.equal(bestDatasetForChips([gpu,mlperf,other],list,'CPU'),other);
  assert.equal(bestDatasetForChips([other,gpu,cpu],list,'CPU'),cpu);
  assert.equal(bestDatasetForChips([other,mlperf],list),mlperf);
  assert.equal(bestDatasetForChips([other,more],[{id:'a'}]),other);
  assert.equal(bestDatasetForChips([gpu],[{id:'missing'}]),null);
});

test('generation groups retain every chip exactly once',()=>{const all=generationGroups(chips).flatMap(g=>g.chips.map(c=>c.id));assert.deepEqual([...all].sort(),chips.map(c=>c.id).sort());assert.ok(generationGroups(visibleChips(chips,{vendor:'Apple',family:'M-series'})).every(g=>g.vendor==='Apple'));});
test('score axis starts at zero and contains every value',()=>{for(const values of [[14898,6068],[.12,.01],[100],[]]){const a=niceAxis(values);assert.equal(a.ticks[0],0);assert.ok(a.max>=Math.max(0,...values));assert.ok(a.ticks.length>=2);assert.ok(a.ticks.every((v,i)=>!i||v>a.ticks[i-1]));}});
test('chart and comparison state round trips safely',()=>{const d=chartDatasets([],JSON.parse(readFileSync(new URL('../data/blender-reference.json',import.meta.url))));const s={vendor:'NVIDIA',family:'GeForce',category:'GPU',query:'RTX',mode:'catalog',dataset:d[0].id};const u=new URL(chartURL('https://example.test/atlas/#compare',s,['nvidia-4090']));assert.deepEqual(readChartState(u.search,chips,d),s);assert.deepEqual(parseSelection(u.search,chips),['nvidia-4090']);assert.equal(u.hash,'#compare');assert.equal(readChartState('?vendor=invalid&dataset=invalid',chips,d).vendor,'');});

import {displayTier,chartGroups,pointLanes,tileLabels} from '../assets/model.js';
test('chip tiles split model names into compact labels',()=>{
  const examples=[
    ['Apple M4 Max','Apple','M4','MAX'],
    ['Apple M4','Apple','M4','BASE'],
    ['GeForce RTX 4090','NVIDIA','4090','RTX'],
    ['GeForce RTX 4070 Ti SUPER','NVIDIA','4070','TI SUPER'],
    ['RTX PRO 6000 Blackwell Workstation Edition','NVIDIA','PRO 6000','RTX'],
    ['Radeon RX 7900 XTX','AMD','7900','RX XTX'],
    ['Core Ultra 9 285K','Intel','285K','ULTRA 9'],
    ['Core i9-14900K','Intel','14900K','CORE I9'],
    ['Ryzen 9 9950X3D','AMD','9950X3D','RYZEN 9'],
    ['Ryzen Threadripper PRO 5995WX','AMD','5995WX','TR PRO'],
    ['Threadripper 9980X','AMD','9980X','TR'],
    ['EPYC 9655P','AMD','9655P','EPYC'],
    ['Snapdragon X Elite','Qualcomm','X Elite','SNAPDRAGON'],
    ['Snapdragon X2 Elite Extreme X2E-96-100','Qualcomm','X2E-96-100','SNAPDRAGON'],
    ['Arc B580','Intel','B580','ARC'],
    ['NVIDIA H200 Tensor Core GPU','NVIDIA','H200','NVIDIA'],
  ];
  for(const [name,vendor,primary,secondary] of examples){
    assert.deepEqual(tileLabels({name,vendor}),{primary,secondary},name);
  }
});
test('generation matrix keeps unmeasured variants only in selected measured groups',()=>{const g=chartGroups(chips.filter(c=>c.vendor==='NVIDIA'&&c.family==='GeForce'),new Set(['nvidia-5090','nvidia-4090']));assert.equal(g.length,2);assert.equal(g[0].label,'50 series');assert.ok(g[0].chips.length>1);assert.equal(displayTier(g[0].chips.find(c=>c.id==='nvidia-5090')),'90 class');});
test('Apple visual tiers preserve base Pro Max Ultra order',()=>{const g=chartGroups(chips.filter(c=>c.vendor==='Apple')).find(g=>g.label==='M1');assert.deepEqual(g.chips.map(displayTier),['Base','Pro','Max','Ultra']);});
test('colliding points retain score and occupy different lanes',()=>{const p=pointLanes([{chip:{id:'a'},score:90},{chip:{id:'b'},score:91},{chip:{id:'c'},score:10}],100);assert.equal(p.laneCount,2);assert.notEqual(p.points.find(x=>x.chip.id==='a').lane,p.points.find(x=>x.chip.id==='b').lane);assert.deepEqual(p.points.map(x=>x.score),[10,90,91]);});
