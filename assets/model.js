export function filterChips(chips,{query='',vendor='',category=''}={}){return chips.filter(c=>(!vendor||c.vendor===vendor)&&(!category||c.category===category)&&[c.name,c.family,c.vendor].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.year-a.year||a.name.localeCompare(b.name));}
export function cohortKey(r){return JSON.stringify([r.suite,r.version,r.workload,r.unit,r.backend,r.aggregation,r.higherIsBetter,r.configurationKey]);}
export function rank(records,key){return records.filter(r=>cohortKey(r)===key&&r.status==='measured'&&Number.isFinite(r.score)&&r.score>0).sort((a,b)=>a.higherIsBetter?b.score-a.score:a.score-b.score);}
export function csv(chips){const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';return ['id,name,vendor,family,category,year,source',...chips.map(c=>[c.id,c.name,c.vendor,c.family,c.category,c.year,c.source].map(q).join(','))].join('\n');}

export function parseSelection(search,chips){const valid=new Set(chips.map(c=>c.id));return [...new Set((new URLSearchParams(search).get('compare')||'').split(',').filter(id=>valid.has(id)))].slice(0,4);}
export function shareURL(href,ids){const url=new URL(href);if(ids.length)url.searchParams.set('compare',ids.join(','));else url.searchParams.delete('compare');return url.toString();}
export function evolutionPoints(records,chips){const index=new Map(chips.map(c=>[c.id,c]));return records.filter(r=>index.has(r.chipId)&&Number.isFinite(r.score)&&r.score>0).map(r=>({...r,year:index.get(r.chipId).year,name:index.get(r.chipId).name,vendor:index.get(r.chipId).vendor,family:index.get(r.chipId).family})).sort((a,b)=>a.year-b.year||a.name.localeCompare(b.name));}

export function chartDatasets(records,references,chips=[]){
  const result=[];
  const categories=new Map(chips.map(c=>[c.id,c.category]));
  const withCategory=row=>categories.has(row.chipId)?{...row,category:categories.get(row.chipId)}:row;
  // Public reference observations never enter strict cohorts.
  const referenceGroups=new Map();
  for(const r of references.filter(r=>r.status==='reference-only'&&Number.isFinite(r.score)&&r.score>0)){
    const key=r.datasetId?'dataset:'+r.datasetId:JSON.stringify([r.suite,r.version,r.workload,r.unit,r.aggregation,r.backend,r.os]);
    if(!referenceGroups.has(key))referenceGroups.set(key,[]);
    referenceGroups.get(key).push(withCategory(r));
  }
  for(const [key,rows] of referenceGroups){const r=rows[0];result.push({id:'reference:'+key,label:r.datasetLabel||r.suite+' '+r.version+' · public reference',provider:r.provider||'Blender Open Data',note:r.note||'Public medians · mixed or unknown system conditions · not a controlled ranking.',reference:true,unit:r.unit,higherIsBetter:r.higherIsBetter??true,rows});}
  const keys=[...new Set(records.filter(r=>r.status==='measured').map(cohortKey))];
  for(const key of keys){const rows=rank(records,key).map(withCategory);if(!rows.length)continue;const r=rows[0];result.push({id:'strict:'+key,label:[r.suite+' '+r.version,r.workload,r.backend,r.configurationKey].join(' · '),reference:false,unit:r.unit,higherIsBetter:r.higherIsBetter,rows});}
  return result;
}
export function datasetGroup({id,rows}){
  const key=id.toLowerCase().replace(/^reference:dataset:/,'');
  const mlperf=key.includes('mlperf');
  if(key.includes('2xcpu'))return 'CPU';
  if(mlperf&&/8x|accelerator|gpu/.test(key))return 'Accelerator';
  const accelerators=rows.filter(r=>r.category==='Accelerator'||(
    (mlperf||/mlperf/i.test(r.suite))&&(r.acceleratorCount===8||/\b8x\b/i.test(`${r.configurationKey} ${r.deviceName}`))
  ));
  if(accelerators.length>rows.length/2)return 'Accelerator';
  if(key.endsWith('-cpu')||key.includes('apple-cpu')||/(^|-)intel(?:-cpu\b|$)/.test(key)||
    (key.includes('blender-single-')&&rows.some(r=>/^cpu$/i.test(r.backend))))return 'CPU';
  return 'GPU';
}
export function bestDatasetForChips(datasets,chips,preferredGroup=''){
  const ids=new Set(chips.map(c=>c.id));
  const defaults=[/^mlperf-inf-6\.1(?:-|$)/,/^blender-5\.3-cpu$/,/^blender-5\.3-gpu$/];
  const candidates=datasets.map(dataset=>({
    dataset,
    count:dataset.rows.filter(r=>ids.has(r.chipId)).length,
    preferred:Number(datasetGroup(dataset)===preferredGroup),
    priority:defaults.findIndex(pattern=>pattern.test(dataset.id.replace(/^reference:dataset:/,''))),
  }));
  candidates.sort((a,b)=>b.count-a.count||b.preferred-a.preferred||b.priority-a.priority);
  return candidates[0]?.count?candidates[0].dataset:null;
}
export function visibleChips(chips,filters={}){
  return filterChips(chips,filters).filter(c=>!filters.family||c.family===filters.family);
}
export function generationGroups(chips){
  const groups=new Map();
  for(const c of chips){
    // Explicit catalog generations first. Otherwise use the release year, not guessed architecture.
    const generation=c.generation||String(c.year);
    const key=JSON.stringify([c.vendor,c.family,generation]);
    if(!groups.has(key))groups.set(key,{key,label:generation,vendor:c.vendor,family:c.family,year:c.year,chips:[]});
    const g=groups.get(key);g.year=Math.min(g.year,c.year);g.chips.push(c);
  }
  return [...groups.values()].map(g=>({...g,chips:g.chips.sort((a,b)=>a.year-b.year||a.name.localeCompare(b.name,undefined,{numeric:true}))})).sort((a,b)=>a.vendor.localeCompare(b.vendor)||a.family.localeCompare(b.family)||a.year-b.year||a.label.localeCompare(b.label,undefined,{numeric:true}));
}
export function niceAxis(scores){
  const max=Math.max(0,...scores.filter(s=>Number.isFinite(s)&&s>0));
  if(!max)return {max:1,ticks:[0,1]};
  const raw=max/5,power=10**Math.floor(Math.log10(raw)),factor=[1,2,2.5,5,10].find(x=>x*power>=raw)||10;
  const step=power*factor,top=Math.ceil(max/step)*step;
  return {max:top,ticks:Array.from({length:Math.round(top/step)+1},(_,i)=>Number((i*step).toPrecision(12)))};
}
export function readChartState(search,chips,datasets){
  const q=new URLSearchParams(search);
  const vendor=q.get('vendor')||'',family=q.get('family')||'',category=q.get('category')||'';
  return {vendor:chips.some(c=>c.vendor===vendor)?vendor:'',family:chips.some(c=>c.family===family&&(!vendor||c.vendor===vendor))?family:'',category:chips.some(c=>c.category===category)?category:'',query:(q.get('q')||'').slice(0,100),mode:q.get('view')==='catalog'?'catalog':'benchmark',dataset:datasets.find(d=>d.id===q.get('dataset'))?.id||datasets.find(d=>d.id==='reference:dataset:blender-5.3-gpu')?.id||datasets[0]?.id||''};
}
export function chartURL(href,state,ids){
  const url=new URL(shareURL(href,ids));
  for(const [param,value] of [['vendor',state.vendor],['family',state.family],['category',state.category],['q',state.query],['view',state.mode==='catalog'?'catalog':''],['dataset',state.dataset]]){
    if(value)url.searchParams.set(param,value);else url.searchParams.delete(param);
  }
  return url.toString();
}

/** Visual tiers are labels, not a claim of equivalent performance across brands. */
export function displayTier(chip){
  if(chip.vendor==='Apple'&&chip.family==='M-series')return chip.name.match(/\b(Pro|Max|Ultra)$/)?.[1]||'Base';
  if(chip.vendor==='NVIDIA'&&chip.family==='GeForce'){
    const match=chip.name.match(/RTX \d{2}(60|70|80|90)\b/);
    return match?match[1]+' class':'Other';
  }
  return 'Other';
}
export function chartGroups(chips,measuredIds=null){
  const tierOrder=['Base','Pro','Max','Ultra','60 class','70 class','80 class','90 class','Other'];
  return generationGroups(chips)
    .filter(g=>measuredIds===null||g.chips.some(c=>measuredIds.has(c.id)))
    .map(g=>({...g,chips:[...g.chips].sort((a,b)=>tierOrder.indexOf(displayTier(a))-tierOrder.indexOf(displayTier(b))||a.name.localeCompare(b.name,undefined,{numeric:true}))}))
    .sort((a,b)=>a.vendor.localeCompare(b.vendor)||a.family.localeCompare(b.family)||b.year-a.year||b.label.localeCompare(a.label,undefined,{numeric:true}));
}
/** Keep x coordinates exact. Overlapping dots are separated vertically, not shifted horizontally. */
export function pointLanes(points,max,gap=.045){
  if(!points.length)return {points:[],laneCount:0};
  const last=[],result=[];
  for(const p of [...points].sort((a,b)=>a.score-b.score||a.chip.id.localeCompare(b.chip.id))){
    const x=p.score/max;let lane=last.findIndex(v=>x-v>=gap);
    if(lane===-1)lane=last.length;last[lane]=x;result.push({...p,lane});
  }
  return {points:result,laneCount:last.length};
}

export function tileLabels(chip){
  const name=chip.name.trim();
  let match;
  if((match=name.match(/^Apple\s+(M\d+)(?:\s+(Pro|Max|Ultra))?/i)))return {primary:match[1],secondary:(match[2]||'Base').toUpperCase()};
  if((match=name.match(/^GeForce\s+RTX\s+(\d+)(.*)$/i)))return {primary:match[1],secondary:(match[2].trim()||'RTX').toUpperCase()};
  if((match=name.match(/^RTX\s+PRO\s+(\d+)/i)))return {primary:'PRO '+match[1],secondary:'RTX'};
  if((match=name.match(/^Radeon\s+RX\s+(\d+)(.*)$/i)))return {primary:match[1],secondary:('RX'+match[2]).trim().toUpperCase()};
  if((match=name.match(/^Core\s+Ultra\s+(\d+)\s+(\S+)/i)))return {primary:match[2],secondary:'ULTRA '+match[1]};
  if((match=name.match(/^Core\s+i(\d+)[\s-]+(\S+)/i)))return {primary:match[2],secondary:'CORE I'+match[1]};
  if((match=name.match(/^(?:Ryzen\s+)?Threadripper(?:\s+(PRO))?\s+(\S+)/i)))return {primary:match[2],secondary:match[1]?'TR PRO':'TR'};
  if((match=name.match(/^Ryzen\s+(\d+)\s+(\S+)/i)))return {primary:match[2],secondary:'RYZEN '+match[1]};
  if((match=name.match(/^EPYC\s+(\S+)/i)))return {primary:match[1],secondary:'EPYC'};
  if((match=name.match(/^Snapdragon\s+(.+)$/i)))return {primary:(match[1].match(/\b[A-Z0-9]+-[A-Z0-9-]+$/i)?.[0]||match[1]).trim(),secondary:'SNAPDRAGON'};
  if((match=name.match(/^Arc\s+(\S+)/i)))return {primary:match[1],secondary:'ARC'};
  const tokens=name.split(/\s+/);
  return {primary:tokens.find(token=>/\d/.test(token))||tokens[0],secondary:chip.vendor};
}
