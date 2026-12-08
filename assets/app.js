import {filterChips,cohortKey,rank,csv} from './model.js';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(url,text)=>{const n=el('a',text);if(/^https:\/\//.test(url))n.href=url;return n;};
const load=async path=>{const r=await fetch(new URL('../data/'+path,import.meta.url));if(!r.ok)throw Error('Unable to load '+path);return r.json();};
const selected=new Set();
try{
const [chips,records,sources]=await Promise.all(['chips.json','benchmarks.json','sources.json'].map(load));
const options=(node,values)=>values.forEach(v=>{const o=el('option',v);o.value=v;node.append(o);});
options($('vendor'),[...new Set(chips.map(c=>c.vendor))].sort());options($('category'),[...new Set(chips.map(c=>c.category))].sort());
for(const [name,value] of [['Catalog entries',chips.length],['Vendors',new Set(chips.map(c=>c.vendor)).size],['Benchmark records',records.length]]){const d=el('div');d.append(el('strong',value),el('span',name));$('stats').append(d);}
const filtered=()=>filterChips(chips,{query:$('search').value,vendor:$('vendor').value,category:$('category').value});
function compare(){ $('comparison').replaceChildren();for(const id of selected){const c=chips.find(x=>x.id===id);const d=el('div',undefined,'card');d.append(el('strong',c.name),el('p',c.vendor+' · '+c.category+' · '+c.year),link(c.source,'Specification source'));$('comparison').append(d);}if(!selected.size)$('comparison').append(el('p','No chips selected.'));}
function render(){const list=filtered();$('count').textContent=list.length+' catalog entries';$('rows').replaceChildren();for(const c of list){const tr=el('tr'),td=el('td'),check=el('input');check.type='checkbox';check.checked=selected.has(c.id);check.disabled=selected.size>=4&&!check.checked;check.setAttribute('aria-label','Compare '+c.name);check.onchange=()=>{check.checked?selected.add(c.id):selected.delete(c.id);render();};td.append(check);tr.append(td,...[c.name,c.vendor,c.family,c.category,c.year].map(v=>el('td',v)));const src=el('td');src.append(link(c.source,'Vendor'));tr.append(src);$('rows').append(tr);}compare();$('timeline').replaceChildren();for(const year of [...new Set(list.map(c=>c.year))].sort((a,b)=>a-b)){const d=el('div',undefined,'timeline-row');d.append(el('b',year),el('span',list.filter(c=>c.year===year).map(c=>c.name).join(' · ')));$('timeline').append(d);}}
for(const id of ['search','vendor','category'])$(id).addEventListener('input',render);
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([csv(filtered())],{type:'text/csv'}));const a=el('a');a.href=url;a.download='silicon-atlas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
for(const s of sources){const d=el('div',undefined,'card');d.append(link(s.url,s.name),el('p',s.status+' — '+s.scope));$('source-list').append(d);}
const cohorts=new Map(records.map(r=>[cohortKey(r),r]));for(const [key,r] of cohorts){const o=el('option',[r.suite,r.version,r.workload,r.backend,r.aggregation,r.configurationKey].join(' / '));o.value=key;$('metric').append(o);}
function chart(){const rows=rank(records,$('metric').value);$('chart').replaceChildren();$('bench-note').textContent=rows.length?'Only measured results within this exact cohort; bar length shows raw score.':'No approved measured results yet. The catalog is not a performance ranking.';const max=Math.max(1,...rows.map(r=>r.score));for(const r of rows){const d=el('div',undefined,'card');d.append(el('strong',(chips.find(c=>c.id===r.chipId)?.name||r.chipId)+' — '+r.score+' '+r.unit));const bar=el('div',undefined,'bar'),span=el('span');span.style.width=(100*r.score/max)+'%';bar.append(span);d.append(bar,link(r.sourceUrl,'Result source'));$('chart').append(d);}}
$('metric').disabled=!cohorts.size;$('metric').onchange=chart;render();chart();
}catch(e){$('count').textContent='Dataset unavailable: '+e.message;}
$('theme').onclick=()=>{const root=document.documentElement;const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;root.dataset.theme=dark?'light':'dark';};
