import {csv,parseSelection,visibleChips,generationGroups,niceAxis,chartDatasets,readChartState,chartURL} from './model.js';
const $=id=>document.getElementById(id);
const el=(tag,value,cls)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=String(value);if(cls)node.className=cls;return node;};
const link=(url,label)=>{const node=el('a',label);if(typeof url==='string'&&/^https:\/\//.test(url))node.href=url;return node;};
const load=async file=>{const response=await fetch(new URL('../data/'+file,import.meta.url));if(!response.ok)throw Error('Unable to load '+file);return response.json();};
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const colors={Apple:'apple',Intel:'intel',AMD:'amd',NVIDIA:'nvidia',Qualcomm:'qualcomm'};
const color=(node,vendor)=>{node.style.setProperty('--vendor-color','var(--'+(colors[vendor]||'other')+')');return node;};
const dot=vendor=>color(el('span',undefined,'vendor-dot'),vendor);
const stateTheme=()=>document.documentElement.dataset.theme||'auto';
function applyTheme(value){if(value==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=value;$('theme-label').textContent=value[0].toUpperCase()+value.slice(1);try{localStorage.setItem('silicon-atlas-theme',value);}catch{}}
try{const saved=localStorage.getItem('silicon-atlas-theme');if(['auto','light','dark'].includes(saved))applyTheme(saved);}catch{}
$('theme').onclick=()=>applyTheme({auto:'light',light:'dark',dark:'auto'}[stateTheme()]);
try{
  const [chips,records,references,sources]=await Promise.all(['chips.json','benchmarks.json','blender-reference.json','sources.json'].map(load));
  const datasets=chartDatasets(records,references);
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
  familyOptions();setOptions($('category'),[...new Set(chips.map(c=>c.category))].sort().map(n=>[n,n]),'All categories');$('category').value=state.category;
  setOptions($('metric'),datasets.map(d=>[d.id,d.label]),datasets.length?null:'No approved data');$('metric').value=state.dataset;$('metric').disabled=!datasets.length;
  $('search').value=state.query;
  for(const id of ['family','category','metric','search'])$(id).addEventListener(id==='search'?'input':'change',()=>{state[({metric:'dataset',search:'query'})[id]||id]=$(id).value;sync();render();});
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{state.mode=b.dataset.mode;sync();render();};
  function share(){const url=chartURL(location.href,state,[...selected]);if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>{$('share-status').textContent='Link copied.';}).catch(()=>fallback(url));else fallback(url);}
  function fallback(url){const a=el('a','Open shareable link');a.href=url;$('share-status').replaceChildren(a);}
  $('share').onclick=share;$('chart-share').onclick=share;$('clear').onclick=()=>{selected.clear();sync();render();};
  $('export').onclick=()=>{const url=URL.createObjectURL(new Blob([csv(filtered())],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='silicon-atlas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  for(const s of sources){const card=el('article',undefined,'source-card');card.append(link(s.url,s.name),el('p',s.scope),el('p',s.status,'small'));$('source-list').append(card);}
  function tile(chip,record,max){const b=color(el('button',undefined,'chip-tile'),chip.vendor);b.type='button';b.dataset.chip=chip.id;b.setAttribute('aria-pressed',String(selected.has(chip.id)));b.disabled=selected.size>=4&&!selected.has(chip.id);const name=chip.name.replace(/^Apple /,'').replace(/^GeForce /,'').replace(/^Radeon /,'');b.append(el('span',name,'chip-label'));if(record){const value=el('span',fmt(record.score),'chip-value');value.append(el('small',' · n='+record.sampleCount));b.append(value);b.style.setProperty('--position',(100*record.score/max)+'%');b.title=chip.name+' · '+fmt(record.score)+' '+record.unit+' · '+record.sampleCount+' submissions';}else b.append(el('span',chip.category+' · '+chip.year,'chip-value'));b.setAttribute('aria-label','Compare '+chip.name+(record?', score '+fmt(record.score):''));b.onclick=()=>toggle(chip.id);return b;}
  function groupLabel(group){const d=el('div',undefined,'group-label');d.append(el('strong',group.label),el('small',group.vendor+' · '+group.family));return d;}
  function empty(message,description){const d=el('div',undefined,'empty-state');d.append(el('strong',message),el('p',description));return d;}
  function summary(items){$('stats').replaceChildren();for(const [label,value,note] of items){const d=el('div');d.append(el('span',label,'summary-label'),el('strong',value,'summary-value'),el('span',note,'summary-note'));$('stats').append(d);}}
  function renderChart(list,obs){
    const d=active(),shown=list.filter(c=>obs.has(c.id)),isCatalog=state.mode==='catalog';
    $('chart').classList.toggle('has-axis',!isCatalog&&shown.length>0);$('chart').replaceChildren();
    $('metric-field').hidden=isCatalog;
    $('chart-kicker').textContent=isCatalog?'HARDWARE CATALOG':'PERFORMANCE BY GENERATION';
    $('chart-heading').textContent=isCatalog?'Silicon generation map':d?.label||'No benchmark dataset';
    $('chart-description').textContent=isCatalog?'Browse chip generations without treating catalog metadata as measured performance.':d?d.rows[0].workload+' · '+d.unit+' · '+(d.higherIsBetter?'Higher is better':'Lower is better'):'Choose Catalog to explore hardware while measured datasets are pending.';
    $('chart-notice').textContent=isCatalog?'Catalog records are provisional; tile order represents generations, not performance.':d?.reference?'Reference only — public provider medians with mixed or unknown OS/backend/configuration. Not a controlled ranking.':d?'Strict dataset — only the selected test cohort.':'No strict measured dataset is currently available.';
    if(isCatalog){
      summary([['Catalog entries',fmt(list.length),'Current filters'],['Families',fmt(new Set(list.map(c=>c.family)).size),'Distinct product lines'],['Release years',list.length?Math.min(...list.map(c=>c.year))+'–'+Math.max(...list.map(c=>c.year)):'—','Provisional catalog']]);
      for(const g of generationGroups(list)){const row=el('div',undefined,'catalog-row'),tiles=el('div',undefined,'catalog-tiles');for(const c of g.chips)tiles.append(tile(c));row.append(groupLabel(g),tiles);$('chart').append(row);}
      if(!list.length)$('chart').append(empty('No catalog entries','Change the manufacturer, family or search filter.'));
    }else{
      const sorted=shown.map(c=>({chip:c,record:obs.get(c.id)})).sort((a,b)=>d?.higherIsBetter?b.record.score-a.record.score:a.record.score-b.record.score);
      const best=sorted[0];summary([['Best displayed score',best?fmt(best.record.score):'—',best?.chip.name||'No matching result'],['Coverage',shown.length+' / '+list.length,'Matching chips with scores'],['Submissions',shown.length?fmt(shown.reduce((n,c)=>n+(obs.get(c.id).sampleCount||0),0)):'—','Sum of reported sample counts']]);
      if(!shown.length){const e=empty('No benchmark scores for this selection','Switch to Catalog to see these chips, or choose a different dataset. Missing scores are never estimated.');const b=el('button','View catalog');b.onclick=()=>{state.mode='catalog';sync();render();};e.append(b);$('chart').append(e);}
      else{
        const axis=niceAxis(shown.map(c=>obs.get(c.id).score));const row=el('div',undefined,'axis-row'),ticks=el('div',undefined,'chart-axis');row.append(el('span',d.unit),ticks);for(const v of axis.ticks){const t=el('span',fmt(v),'axis-tick');t.style.left=(100*v/axis.max)+'%';ticks.append(t);}$('chart').append(row);
        for(const g of generationGroups(shown)){const group=el('div',undefined,'plot-row'),plot=el('div',undefined,'group-plot'),grid=el('div',undefined,'gridlines');grid.setAttribute('aria-hidden','true');for(const v of axis.ticks){const l=el('div',undefined,'gridline');l.style.left=(100*v/axis.max)+'%';grid.append(l);}plot.append(grid);for(const c of [...g.chips].sort((a,b)=>obs.get(a.id).score-obs.get(b.id).score)){const lane=el('div',undefined,'lane');lane.append(tile(c,obs.get(c.id),axis.max));plot.append(lane);}group.append(groupLabel(g),plot);$('chart').append(group);}
      }
    }
    $('legend').replaceChildren();for(const v of [...new Set((isCatalog?list:shown).map(c=>c.vendor))]){const s=el('span');s.append(dot(v),document.createTextNode(v));$('legend').append(s);}
    $('chart-source').replaceChildren();if(isCatalog)$('chart-source').textContent='Source: vendor catalog references';else if(d){$('chart-source').append(link(d.rows[0].sourceUrl,d.reference?'Source: public provider query':'Source: published cohort'));if(d.reference&&d.rows[0].observedAt)$('chart-source').append(document.createTextNode(' · Observed '+d.rows[0].observedAt));}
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
    items.push(['Methodology',d?.reference?'Mixed-condition public medians are kept separate from strict test cohorts.':'Only matching benchmark definitions and test cohorts are compared.']);
    for(const [title,body] of items){const a=el('article',undefined,'insight');a.append(el('h3',title),el('p',body));target.append(a);}
  }
  function renderCompare(obs){
    $('comparison').replaceChildren();const ids=[...selected];if(!ids.length){$('comparison').append(empty('No chips selected','Choose chip tiles above or check entries in the data table.'));return;}
    const base=obs.get(ids[0]),d=active();
    for(const id of ids){const c=byId.get(id),record=obs.get(id);const card=el('article',undefined,'compare-card');const title=el('h3');title.append(dot(c.vendor),document.createTextNode(c.name));card.append(title,el('p',c.family+' · '+c.category+' · '+c.year));
      card.append(el('div',record?fmt(record.score):'—','score'),el('p',record?d.unit+' · n='+record.sampleCount+(d.reference?' · reference only':''):'No result in the selected dataset','small'));
      if(base&&record&&id!==ids[0]){const delta=(record.score/base.score-1)*100;card.append(el('p',(delta>=0?'+':'')+fmt(delta)+'% raw score vs '+byId.get(ids[0]).name));}
      if(c.specifications){const dl=el('dl');for(const [key,value] of Object.entries(c.specifications)){dl.append(el('dt',key),el('dd',value));}card.append(dl);}
      else card.append(el('p','Detailed specs not reviewed.','small'));
      card.append(link(c.specSource||c.source,c.specSource?'Reviewed fields source':'Vendor reference'));
      const remove=el('button','Remove');remove.onclick=()=>toggle(id);const controls=el('div');controls.append(remove);card.append(controls);$('comparison').append(card);
    }
  }
  function renderTable(list,obs){
    $('count').textContent=list.length+' catalog entries · '+list.filter(c=>obs.has(c.id)).length+' available scores';$('rows').replaceChildren();
    for(const c of list){const record=obs.get(c.id),tr=el('tr'),check=el('input');check.type='checkbox';check.checked=selected.has(c.id);check.disabled=selected.size>=4&&!check.checked;check.setAttribute('aria-label','Compare '+c.name);check.onchange=()=>toggle(c.id);
      const cell=el('td');cell.append(check);const name=el('td');const strong=el('strong');strong.append(dot(c.vendor),document.createTextNode(c.name));name.append(strong,el('span',c.vendor,'small'));
      const src=el('td');src.append(link(record?.sourceUrl||c.specSource||c.source,record?'Benchmark':c.specSource?'Specs':'Vendor'));
      tr.append(cell,name,el('td',c.family),el('td',c.category),el('td',c.year,'number'),el('td',record?fmt(record.score):'—','number'),el('td',record?fmt(record.sampleCount):'—','number'),src);$('rows').append(tr);
    }
  }
  function render(){
    for(const b of $('vendor-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.vendor===state.vendor));
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));
    const list=filtered(),obs=observations();renderChart(list,obs);renderCompare(obs);renderTable(list,obs);
  }
  render();
}catch(error){$('dataset-meta').textContent='Dataset unavailable: '+error.message;$('chart-notice').textContent='Unable to load data. Serve the project over HTTP, then refresh.';console.error(error);}
