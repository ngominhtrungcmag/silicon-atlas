import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartDatasets} from '../assets/model.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const chips=read('chips.json'),refs=read('additional-references.json'),old=read('blender-reference.json');
const chipIds=new Set(chips.map(c=>c.id));
const datasets=chartDatasets([], [...old,...refs]);
const licenses={'Blender Open Data':'CC0-1.0','Open GPU Benchmarks':'CC-BY-4.0','MLCommons':'Apache-2.0'};

test('catalog IDs, years and sources are valid',()=>{
  assert.equal(chips.length,123);
  assert.equal(chipIds.size,chips.length);
  for(const c of chips){
    assert.ok(c.id);
    assert.ok(Number.isInteger(c.year),c.id);
    assert.equal(new URL(c.source).protocol,'https:',c.id);
  }
});

test('new observations have source, explicit cohort and reviewed license',()=>{
  assert.equal(refs.length,259);
  const seen=new Set();
  for(const r of refs){
    for(const k of ['datasetId','datasetLabel','provider','chipId','deviceName','suite','version','workload','unit','aggregation','backend','os','sourceUrl','observedAt','license','licenseUrl','note'])assert.ok(r[k],k);
    assert.ok(chipIds.has(r.chipId),r.chipId);
    assert.equal(r.status,'reference-only');
    assert.equal(r.license,licenses[r.provider],r.provider);
    assert.equal(new URL(r.sourceUrl).protocol,'https:');
    assert.equal(new URL(r.licenseUrl).protocol,'https:');
    assert.equal(new Date(r.observedAt).toISOString().slice(0,10),r.observedAt);
    assert.ok(Number.isFinite(r.score)&&r.score>0);
    assert.ok(Number.isInteger(r.sampleCount)&&r.sampleCount>0);
    assert.equal(typeof r.higherIsBetter,'boolean');
    const key=r.datasetId+'|'+r.chipId;
    assert.ok(!seen.has(key),key);
    seen.add(key);
  }
});

test('dataset definition cannot mix providers, versions, units or workload',()=>{
  assert.equal(datasets[0].rows.length,10);
  for(const d of datasets){
    for(const k of ['provider','suite','version','workload','unit','backend','os','aggregation','configurationKey','higherIsBetter'])assert.equal(new Set(d.rows.map(r=>r[k])).size,1,d.label+' '+k);
    assert.ok(d.reference);
  }
  const gaming=datasets.filter(d=>d.provider==='Open GPU Benchmarks');
  assert.equal(gaming.length,7);
  assert.ok(gaming.every(d=>d.rows.length===1&&d.rows[0].sampleCount===1&&d.rows[0].configurationKey));
  const rtx5080=gaming.find(d=>d.rows[0].chipId==='nvidia-5080').rows[0];
  assert.match(rtx5080.workload,/FSR 2\.1 Quality/);
  assert.equal(rtx5080.score,184.03);
});

test('MLPerf publishes separate Offline accelerator and CPU-only system cohorts',()=>{
  const mlperf=datasets.filter(d=>d.provider==='MLCommons');
  assert.equal(mlperf.length,26);
  assert.equal(mlperf.flatMap(d=>d.rows).length,30);
  const categories=new Map(chips.map(c=>[c.id,c.category]));
  const acceleratorIds=new Set(),cpuIds=new Set(),legacyIds=new Set();
  for(const d of mlperf){
    const rows=d.rows;
    const cpu=rows[0].datasetId.includes('-2xcpu-');
    for(const r of rows){
      assert.equal(r.suite,'MLPerf Inference');
      assert.ok(cpu?r.version==='6.1':['5.1','6.1'].includes(r.version));
      assert.match(r.workload,/Offline$/);
      assert.equal(categories.get(r.chipId),cpu?'CPU':'Accelerator');
      assert.ok(r.datasetId.startsWith('mlperf-inf-'+r.version+(cpu?'-2xcpu-':'-8x-')));
      assert.match(r.configurationKey,/^closed\|available\|datacenter\|offline\|/);
      assert.match(r.configurationKey,cpu?/\|accelerators=0\|.*\|host-processors-per-node=2\|/:/\|accelerators=8\|/);
      assert.ok(r.deviceName.startsWith(cpu?'2x ':'8x '));
      assert.equal(r.sampleCount,1);
      assert.equal(r.observedAt,'2026-12-08');
      assert.equal(r.higherIsBetter,true);
      assert.match(r.note,/system-level/i);
      const release='https://github.com/mlcommons/inference_results_v'+r.version;
      const source=new URL(r.sourceUrl);
      const summary=r.version==='6.1'?'summary.json':'summary_results.json';
      const whisper=r.workload==='Whisper Offline';
      assert.equal(r.sourceUrl.split('/blob/')[0],release);
      if(r.version==='6.1'&&!whisper){
        assert.match(source.pathname,/\/blob\/[a-f0-9]{40}\/summary\.json$/);
        assert.match(source.hash,/^#L\d+$/);
      }else{
        assert.match(source.pathname,/\/blob\/[a-f0-9]{40}\/closed\/.+\/performance\/run_1\/mlperf_log_summary\.txt$/);
      }
      if(whisper){
        assert.equal(r.unit,'Tokens/s');
        assert.match(r.note,/summary\.json labels this value Samples\/s/);
      }
      assert.equal(r.sourceAccess,'official GitHub '+summary+' (Apache-2.0)');
      assert.equal(r.licenseUrl,release+'/blob/main/LICENSE.md');
      (cpu?cpuIds:r.version==='6.1'?acceleratorIds:legacyIds).add(r.chipId);
    }
  }
  assert.deepEqual([...acceleratorIds].sort(),[
    'amd-mi300x','amd-mi350x','amd-mi355x','nvidia-b200','nvidia-b300',
    'nvidia-gb200','nvidia-gb300','nvidia-rtxpro6000-blackwell-server'
  ]);
  assert.deepEqual([...cpuIds].sort(),['intel-xeon-6787p','intel-xeon-6788p','intel-xeon-6972p','intel-xeon-6980p']);
  assert.deepEqual([...legacyIds].sort(),['amd-mi300x','amd-mi325x','nvidia-b200','nvidia-h100','nvidia-h200']);
  const llama=datasets.find(d=>d.id==='reference:dataset:mlperf-inf-6.1-8x-llama2-70b-offline');
  assert.deepEqual(llama.rows.map(r=>[r.chipId,r.score]),[
    ['nvidia-b300',113101],['nvidia-rtxpro6000-blackwell-server',29796.7]
  ]);
  for(const suffix of ['llama31-8b','whisper']){
    const cohort=mlperf.find(d=>d.id==='reference:dataset:mlperf-inf-6.1-2xcpu-'+suffix+'-offline');
    assert.deepEqual(cohort.rows.map(r=>r.chipId).sort(),['intel-xeon-6787p','intel-xeon-6980p']);
  }
});

test('refresh keeps the default GPU reference, backend filters and single submissions distinct',()=>{
  const latest=datasets.find(d=>d.id==='reference:dataset:blender-5.3-gpu');
  assert.equal(latest.rows.length,56);
  assert.ok(latest.rows.some(r=>r.chipId==='apple-m5-ultra'));
  const backendCounts={OPTIX:23,METAL:20,HIP:8,ONEAPI:5,CPU:44};
  for(const [backend,count] of Object.entries(backendCounts)){
    const rows=refs.filter(r=>r.datasetId==='blender-5.3-'+backend.toLowerCase());
    assert.equal(rows.length,count,backend);
    for(const r of rows){
      assert.equal(r.backend,backend);
      assert.equal(r.version,'5.3.0');
      assert.equal(new URL(r.sourceUrl).searchParams.get('compute_type'),backend);
      assert.equal(r.sourceAccess,'live provider query (DataTables JSON)');
    }
  }
  assert.ok(datasets.filter(d=>d.rows[0].aggregation==='single submission').every(d=>d.rows.length===1&&d.rows[0].sampleCount===1));
});
