import {csv,parseSelection,visibleChips,niceAxis,chartDatasets,datasetGroup,bestDatasetForChips,readChartState,chartURL,displayTier,chartGroups,pointLanes,tileLabels} from './model.js';
const $=id=>document.getElementById(id);
const el=(tag,value,cls)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=String(value);if(cls)node.className=cls;return node;};
const link=(url,label)=>{
  const node=el('a',label);
  if(typeof url==='string'&&/^https:\/\//.test(url)){
    node.href=url;node.target='_blank';node.rel='noopener noreferrer';
  }
  return node;
};
const load=async file=>{const response=await fetch(new URL('../data/'+file,import.meta.url));if(!response.ok)throw Error('Unable to load '+file);return response.json();};
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const colors={Apple:'apple',Intel:'intel',AMD:'amd',NVIDIA:'nvidia',Qualcomm:'qualcomm'};
const color=(node,vendor)=>{node.style.setProperty('--vendor-color','var(--'+(colors[vendor]||'other')+')');return node;};
const dot=vendor=>color(el('span',undefined,'vendor-dot'),vendor);
const stateTheme=()=>document.documentElement.dataset.theme||'auto';
function applyTheme(value){
  if(value==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=value;
  const label=value[0].toUpperCase()+value.slice(1);
  $('theme-label').textContent=label;
  $('theme').setAttribute('aria-label',`Theme: ${label}. Switch theme`);
  try{localStorage.setItem('silicon-atlas-theme',value);}catch{}
}
try{const saved=localStorage.getItem('silicon-atlas-theme');if(['auto','light','dark'].includes(saved))applyTheme(saved);}catch{}
$('theme').onclick=()=>applyTheme({auto:'light',light:'dark',dark:'auto'}[stateTheme()]);
try{
  const [chips,records,originalReferences,additionalReferences,sources]=await Promise.all(['chips.json','benchmarks.json','blender-reference.json','additional-references.json','sources.json'].map(load));
  const references=[...originalReferences,...additionalReferences];
  const datasets=chartDatasets(records,references,chips);
  const datasetGroups=new Map(datasets.map(d=>[d.id,datasetGroup(d)]));
  const groupLabels={GPU:'GPU Rendering & Gaming',CPU:'CPU Rendering & Inference',Accelerator:'AI Accelerators (System-level)'};
  const state=readChartState(location.search,chips,datasets);
  const selected=new Set(parseSelection(location.search,chips));
  const byId=new Map(chips.map(c=>[c.id,c]));
  const vendors=[...new Set(chips.map(c=>c.vendor))].sort();
  $('dataset-meta').textContent=chips.length+' catalog entries · '+vendors.length+' vendors · '+references.length+' public reference observations · '+records.length+' strict benchmark records';
  const active=()=>datasets.find(d=>d.id===state.dataset);
  const filtered=()=>visibleChips(chips,state);
  const observations=()=>new Map((active()?.rows||[]).map(r=>[r.chipId,r]));
  const sync=()=>history.replaceState(null,'',chartURL(location.href,state,[...selected]));
  const toggle=id=>{if(selected.has(id))selected.delete(id);else if(selected.size<4)selected.add(id);sync();render();};
  const setOptions=(node,values,all)=>{node.replaceChildren();if(all){const o=el('option',all);o.value='';node.append(o);}for(const [value,label] of values){const o=el('option',label);o.value=value;node.append(o);}};
  function familyOptions(){const names=[...new Set(chips.filter(c=>!state.vendor||c.vendor===state.vendor).map(c=>c.family))].sort();if(!names.includes(state.family))state.family='';setOptions($('family'),names.map(n=>[n,n]),'All families');$('family').value=state.family;}
  for(const vendor of ['',...vendors]){const b=el('button');b.type='button';b.dataset.vendor=vendor;if(vendor)b.append(dot(vendor));b.append(document.createTextNode(vendor||'All chips'));b.onclick=()=>{state.vendor=vendor;familyOptions();sync();render();};$('vendor-tabs').append(b);}
  familyOptions();setOptions($('category'),[...new Set(chips.map(c=>c.category))].sort().map(n=>[n,n]),'All categories');
  function datasetOptions(list){
    const ids=new Set(list.map(c=>c.id));
    const options={GPU:[],CPU:[],Accelerator:[]};
    let best, bestCount=0;
    for(const d of datasets){
      const count=d.rows.filter(r=>ids.has(r.chipId)).length;
      if(d.id!==state.dataset&&count>bestCount){best=d;bestCount=count;}
      options[datasetGroups.get(d.id)].push([d.id,`${d.label} (${count} results)`]);
    }
    const metric=$('metric');
    setOptions(metric,[],datasets.length?null:'No approved data');
    if(datasets.length){
      for(const [group,label] of Object.entries(groupLabels)){
        const section=el('optgroup');section.label=label;
        setOptions(section,options[group]);metric.append(section);
      }
    }
    metric.value=state.dataset;metric.disabled=!datasets.length;
    return best;
  }
  $('search').value=state.query;
  for(const id of ['family','category','metric','search'])$(id).addEventListener(id==='search'?'input':'change',()=>{
    state[({metric:'dataset',search:'query'})[id]||id]=$(id).value;
    if(id==='category'&&state.category){
      const list=filtered(),obs=observations();
      if(!list.some(c=>obs.has(c.id)))state.dataset=bestDatasetForChips(datasets,list,state.category)?.id??state.dataset;
    }
    sync();render();
  });
  const workloadButtons=$('workload-tabs').children;
  for(const b of workloadButtons){
    b.disabled=!datasets.length;
    b.onclick=()=>{
      state.mode='benchmark';state.category=b.dataset.workload;
      state.dataset=bestDatasetForChips(datasets,filtered(),state.category)?.id??state.dataset;
      sync();render();
    };
  }
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{state.mode=b.dataset.mode;sync();render();};
  async function share(targetId){
    const status=$(targetId),url=chartURL(location.href,state,[...selected]);
    status.replaceChildren();
    try{
      await navigator.clipboard.writeText(url);
      status.textContent='Link copied.';
    }catch{
      const a=el('a','Open shareable link');a.href=url;status.replaceChildren(a);
    }
  }
  $('share').onclick=()=>share('compare-share-status');
  $('chart-share').onclick=()=>share('share-status');
  $('clear').onclick=()=>{selected.clear();sync();render();};
  $('export').onclick=()=>{const url=URL.createObjectURL(new Blob([csv(filtered())],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='silicon-atlas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  for(const s of sources){const card=el('article',undefined,'source-card');card.append(link(s.url,s.name),el('p',s.scope),el('p',s.status,'small'));for(const entry of s.links||[]){const p=el('p',undefined,'small');p.append(link(entry.url,entry.label));card.append(p);}$('source-list').append(card);}
  const tierColors={Base:'var(--tier-base)',Pro:'var(--tier-pro)',Max:'var(--tier-max)',Ultra:'var(--tier-ultra)','60 class':'var(--tier-base)','70 class':'var(--tier-pro)','80 class':'var(--tier-max)','90 class':'var(--tier-ultra)',Other:'var(--other)'};
  const tierMode=list=>{const families=new Set(list.map(c=>c.vendor+' / '+c.family));return families.size===1&&list.length>0&&(list[0].vendor==='Apple'||(list[0].vendor==='NVIDIA'&&list[0].family==='GeForce'));};
  const pointColor=(chip,byTier)=>byTier?(tierColors[displayTier(chip)]||tierColors.Other):'var(--'+(colors[chip.vendor]||'other')+')';
  function tile(chip,record,byTier){
    const b=el('button',undefined,'chip-tile');b.type='button';b.dataset.chip=chip.id;
    b.style.setProperty('--chip-color',pointColor(chip,byTier));
    b.setAttribute('aria-pressed',String(selected.has(chip.id)));b.disabled=selected.size>=4&&!selected.has(chip.id);
    const {primary,secondary}=tileLabels(chip),name=el('span',primary,'tile-name'),sub=el('span',secondary,'tile-sub');
    if(primary.length>4)name.classList.add('compact');
    if(secondary.length>8)sub.classList.add('compact');
    b.append(el('span',undefined,'tile-dot'),name,sub);
    if(state.mode==='benchmark'&&!record)b.classList.add('unmeasured');
    b.title=(record?.deviceName||chip.name)+(record?' · '+fmt(record.score)+' '+record.unit+' · n='+record.sampleCount:' · no score in selected dataset');
    b.setAttribute('aria-label','Compare '+chip.name+(record?', score '+fmt(record.score):', no score'));
    b.onclick=()=>toggle(chip.id);return b;
  }
  const laneTop=lane=>(lane*26+22)+'px';
  function plotPoint(chip,record,max,lane,byTier,rowIndex){
    const ratio=record.score/max;
    const b=el('button',undefined,'score-point');b.type='button';b.dataset.point=chip.id;
    b.style.setProperty('--point-color',pointColor(chip,byTier));b.style.left=(100*ratio)+'%';b.style.top=laneTop(lane);
    b.title=(record.deviceName||chip.name)+' — '+fmt(record.score)+' '+record.unit+' · n='+record.sampleCount;
    b.setAttribute('aria-label','Compare '+b.title);b.setAttribute('aria-pressed',String(selected.has(chip.id)));b.disabled=selected.size>=4&&!selected.has(chip.id);
    const tip=el('span',b.title,'point-tip');
    if(rowIndex===0)tip.classList.add('tip-below');
    if(ratio<.18)tip.classList.add('tip-left');
    if(ratio>.82)tip.classList.add('tip-right');
    b.append(tip);b.onclick=()=>toggle(chip.id);return b;
  }
  const chartScroll=$('chart-scroll');
  function fitPointTips(){
    const {left,right}=chartScroll.getBoundingClientRect();
    for(const tip of chartScroll.querySelectorAll('.score-point:is(:hover, :focus-visible) .point-tip')){
      tip.style.translate='none';
      const bounds=tip.getBoundingClientRect();
      const offset=Math.max(0,left-bounds.left)-Math.max(0,bounds.right-right);
      if(offset)tip.style.translate=offset+'px';
    }
  }
  chartScroll.addEventListener('pointerover',fitPointTips);
  chartScroll.addEventListener('focusin',fitPointTips);
  chartScroll.addEventListener('scroll',fitPointTips);
  window.addEventListener('resize',fitPointTips);
  function empty(message,description){const d=el('div',undefined,'empty-state');d.append(el('strong',message),el('p',description));return d;}
  function summary(items){$('stats').replaceChildren();for(const [label,value,note] of items){const d=el('div');d.append(el('span',label,'summary-label'),el('strong',value,'summary-value'),el('span',note,'summary-note'));$('stats').append(d);}}
  function renderChart(list,obs,bestDataset){
    const d=active(),shown=list.filter(c=>obs.has(c.id)),isCatalog=state.mode==='catalog';
    // Keep complete generation blocks for measured rows, while excluding unrelated unmeasured generations.
    const groups=chartGroups(list,isCatalog?null:new Set(shown.map(c=>c.id)));
    const groupedChips=groups.flatMap(g=>g.chips);
    const byTier=tierMode(groupedChips);
    const axis=niceAxis(shown.map(c=>obs.get(c.id).score));
    const chart=$('chart');chart.classList.toggle('has-axis',!isCatalog&&shown.length>0);chart.replaceChildren();
    if(chart.classList.contains('has-axis'))chart.style.setProperty('--range-label-length',Math.max(...shown.map(c=>fmt(obs.get(c.id).score).length)));
    $('metric-field').hidden=isCatalog;
    $('chart-kicker').textContent=isCatalog?'CHIP GENERATIONS':'BENCHMARK RESULTS';
    $('chart-heading').textContent=isCatalog?'Silicon generation map':d?.label||'No benchmark dataset';
    $('chart-description').textContent=isCatalog?'Generations and product variants. No performance values are implied.':d?d.rows[0].workload+' · '+d.rows[0].aggregation+' · '+d.unit+' · '+(d.higherIsBetter?'Higher is better':'Lower is better'):'Choose Catalog while measured datasets are pending.';
    $('chart-notice').textContent=isCatalog?'Catalog records are provisional.':d?.reference?'Reference only — '+d.note:d?'Strict dataset — selected test cohort only.':'No strict measured dataset is currently available.';
    if(isCatalog){
      summary([['Catalog entries',fmt(list.length),'Current filters'],['Families',fmt(new Set(list.map(c=>c.family)).size),'Distinct product lines'],['Release years',list.length?Math.min(...list.map(c=>c.year))+'–'+Math.max(...list.map(c=>c.year)):'—','Provisional catalog']]);
      if(!list.length)chart.append(empty('No catalog entries','Change the manufacturer, family or search filter.'));
    }else{
      const sorted=shown.map(c=>({chip:c,record:obs.get(c.id)})).sort((a,b)=>d?.higherIsBetter?b.record.score-a.record.score:a.record.score-b.record.score);
      const best=sorted[0];summary([['Best displayed score',best?fmt(best.record.score):'—',best?.chip.name||'No matching result'],['Coverage',shown.length+' / '+list.length,'Matching chips with scores'],['Submissions',shown.length?fmt(shown.reduce((n,c)=>n+(obs.get(c.id).sampleCount||0),0)):'—','Sum of reported sample counts']]);
      if(!shown.length){
        const e=empty('No benchmark scores for this selection',bestDataset?'Try another dataset or view these chips in the catalog.':'Switch to Catalog to see these chips. No scores are estimated.');
        const actions=el('div',undefined,'actions'),catalog=el('button','View catalog');
        catalog.onclick=()=>{state.mode='catalog';sync();render();document.querySelector('[data-mode="catalog"]').focus();};
        actions.append(catalog);
        if(bestDataset){
          const switchDataset=el('button','Switch to '+bestDataset.label);
          switchDataset.onclick=()=>{state.dataset=bestDataset.id;sync();render();$('metric').focus();};
          actions.append(switchDataset);
        }
        e.append(actions);chart.append(e);
      }
    }
    if(groups.length){
      const axisRow=el('div',undefined,'atlas-axis-row');axisRow.append(el('span','CHIP GENERATION / VARIANTS','axis-caption'));
      if(!isCatalog)axisRow.append(el('span',d.unit+' · '+(d.higherIsBetter?'higher':'lower')+' is better','axis-caption'));chart.append(axisRow);
      for(const [rowIndex,g] of groups.entries()){
        const row=el('div',undefined,isCatalog?'atlas-row catalog-only':'atlas-row');
        const group=el('div',undefined,'atlas-group'),label=el('div',undefined,'atlas-group-label');
        label.append(el('strong',g.label),el('small',g.vendor+' · '+g.family));
        const tiles=el('div',undefined,'atlas-tiles');
        for(const c of g.chips)tiles.append(tile(c,isCatalog?undefined:obs.get(c.id),byTier));
        group.append(label,tiles);row.append(group);
        if(!isCatalog){
          const points=g.chips.filter(c=>obs.has(c.id)).map(c=>({chip:c,score:obs.get(c.id).score,record:obs.get(c.id)}));
          const placed=pointLanes(points,axis.max,0.045);
          const panel=el('div',undefined,'atlas-track'),grid=el('div',undefined,'atlas-grid');
          grid.setAttribute('aria-hidden','true');
          for(const tick of axis.ticks){const line=el('span',undefined,'atlas-gridline');line.style.left=(100*tick/axis.max)+'%';grid.append(line);}
          panel.append(grid);const track=el('div',undefined,'atlas-track-inner');
          track.style.height=Math.max(48,placed.laneCount*26+18)+'px';
          if(placed.points.length){
            const min=placed.points[0].score,maxPoint=placed.points.at(-1),max=maxPoint.score;
            const band=el('div',undefined,'atlas-range');band.style.left=(100*min/axis.max)+'%';band.style.width=(100*(max-min)/axis.max)+'%';band.style.height=Math.max(30,placed.laneCount*26+4)+'px';track.append(band);
            for(const p of placed.points)track.append(plotPoint(p.chip,p.record,axis.max,p.lane,byTier,rowIndex));
            const end=el('span',fmt(max),'atlas-range-end');end.style.left=(100*max/axis.max)+'%';end.style.top=laneTop(maxPoint.lane);track.append(end);
          }
          panel.append(track);row.append(panel);
        }
        chart.append(row);
      }
      if(!isCatalog){
        const bottom=el('div',undefined,'atlas-axis-row bottom-axis');bottom.append(el('span','', 'axis-caption'));
        const ticks=el('div',undefined,'atlas-ticks');for(const val of axis.ticks){const t=el('span',fmt(val));t.style.left=(100*val/axis.max)+'%';ticks.append(t);}bottom.append(ticks);chart.append(bottom);
      }
    }
    $('legend').replaceChildren();
    if(byTier){const seen=new Set(groupedChips.map(displayTier));for(const tier of seen){const s=el('span'),circle=el('span',undefined,'vendor-dot');circle.style.setProperty('--vendor-color',tierColors[tier]||tierColors.Other);s.append(circle,document.createTextNode(tier));$('legend').append(s);}}
    else for(const v of [...new Set(groupedChips.map(c=>c.vendor))]){const s=el('span');s.append(dot(v),document.createTextNode(v));$('legend').append(s);}
    if(!isCatalog&&groupedChips.some(c=>!obs.has(c.id)))$('legend').append(el('span','Outlined tile = no score'));
    $('chart-source').replaceChildren();if(isCatalog)$('chart-source').textContent='Source: vendor catalog references';else if(d){$('chart-source').append(link(d.rows[0].sourceUrl,d.reference?'Source: '+d.provider:'Source: published cohort'));if(d.reference&&d.rows[0].observedAt)$('chart-source').append(document.createTextNode(' · Observed '+d.rows[0].observedAt));}
    renderInsights(list,obs,d);
  }
  function renderInsights(list,obs,d){
    const target=$('insights');target.replaceChildren();const items=[];
    const matched=list.filter(c=>obs.has(c.id));
    if(state.mode==='benchmark'&&matched.length&&d){
      const sorted=[...matched].sort((a,b)=>d.higherIsBetter?obs.get(b.id).score-obs.get(a.id).score:obs.get(a.id).score-obs.get(b.id).score),top=sorted[0],bottom=sorted.at(-1);
      items.push(['Top displayed score',top.name+' · '+fmt(obs.get(top.id).score)+' '+d.unit]);
      if(sorted.length>1){const ratio=obs.get(top.id).score/obs.get(bottom.id).score;items.push(['Score spread',fmt(Math.abs(ratio-1)*100)+'% difference relative to '+bottom.name+'. '+(d.reference?'Reference observations only.':'Selected cohort only.')]);}
    }
    items.push(['Data coverage',matched.length+' of '+list.length+' filtered chips have results in this benchmark dataset. Missing measurements are not zeros.']);
    items.push(['Methodology',d?.reference?d.note:'Only matching benchmark definitions and test cohorts are compared.']);
    for(const [title,body] of items){const a=el('article',undefined,'insight');a.append(el('h3',title),el('p',body));target.append(a);}
  }
  function renderCompare(obs){
    $('comparison').replaceChildren();const ids=[...selected];if(!ids.length){$('comparison').append(empty('No chips selected','Choose chip tiles above or check entries in the data table.'));return;}
    const base=obs.get(ids[0]),d=active();
    for(const id of ids){const c=byId.get(id),record=obs.get(id);const card=el('article',undefined,'compare-card');const title=el('h3');title.append(dot(c.vendor),document.createTextNode(c.name));card.append(title,el('p',c.family+' · '+c.category+' · '+c.year));
      card.append(el('div',record?fmt(record.score):'—','score'),el('p',record?d.unit+' · n='+record.sampleCount+(d.reference?' · reference only':''):'No result in the selected dataset','small'));
      if(record){card.append(el('p',record.deviceName||c.name,'small'));if(record.onePercentLow!=null)card.append(el('p','1% low: '+fmt(record.onePercentLow)+' FPS','small'));if(record.configurationKey)card.append(el('p',record.configurationKey,'small'));card.append(link(record.sourceUrl,'Benchmark source'));}
      if(base&&record&&id!==ids[0]){const delta=(record.score/base.score-1)*100;card.append(el('p',(delta>=0?'+':'')+fmt(delta)+'% raw score vs '+byId.get(ids[0]).name));}
      if(c.specifications){const dl=el('dl');for(const [key,value] of Object.entries(c.specifications)){dl.append(el('dt',key),el('dd',value));}card.append(dl);}
      else card.append(el('p','Detailed specs not reviewed.','small'));
      card.append(link(c.specSource||c.source,c.specSource?'Reviewed fields source':'Vendor reference'));
      const remove=el('button','Remove');remove.onclick=()=>toggle(id);const controls=el('div');controls.append(remove);card.append(controls);$('comparison').append(card);
    }
  }
  function renderTable(list,obs){
    $('count').textContent=list.length+' catalog entries · '+list.filter(c=>obs.has(c.id)).length+' available scores';$('rows').replaceChildren();
    for(const c of list){const record=obs.get(c.id),tr=el('tr'),check=el('input');check.type='checkbox';check.checked=selected.has(c.id);tr.classList.toggle('is-selected',check.checked);check.disabled=selected.size>=4&&!check.checked;check.setAttribute('aria-label','Compare '+c.name);check.onchange=()=>toggle(c.id);
      const cell=el('td');cell.append(check);const name=el('td');const strong=el('strong');strong.append(dot(c.vendor),document.createTextNode(c.name));name.append(strong,el('span',c.vendor,'small'));if(record?.deviceName&&record.deviceName!==c.name)name.append(el('span',record.deviceName,'small'));
      const src=el('td');src.append(link(record?.sourceUrl||c.specSource||c.source,record?(record.provider||'Benchmark'):c.specSource?'Specs':'Vendor'));
      tr.append(cell,name,el('td',c.family),el('td',c.category),el('td',c.year,'number'),el('td',record?fmt(record.score):'—','number'),el('td',record?fmt(record.sampleCount):'—','number'),src);$('rows').append(tr);
    }
  }
  function render(){
    for(const b of $('vendor-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.vendor===state.vendor));
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));
    const workload=state.category||datasetGroups.get(state.dataset);
    for(const b of workloadButtons)b.setAttribute('aria-pressed',String(state.mode==='benchmark'&&b.dataset.workload===workload));
    $('category').value=state.category;
    const list=filtered(),obs=observations(),bestDataset=datasetOptions(list);renderChart(list,obs,bestDataset);renderCompare(obs);renderTable(list,obs);
  }
  render();
}catch(error){$('dataset-meta').textContent='Dataset unavailable: '+error.message;$('chart-notice').textContent='Unable to load data. Serve the project over HTTP, then refresh.';console.error(error);}
