import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},colorScheme:'light'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
await page.goto('http://127.0.0.1:8080/',{waitUntil:'domcontentloaded'});
await page.locator('#chart .chip-tile').first().waitFor();
assert.ok(await page.locator('#chart .chip-tile').count()>0);
assert.equal(await page.locator('#metric').inputValue(),'reference:dataset:blender-5.3-gpu');
assert.ok(await page.locator('#chart .score-point').count()>=17);
assert.equal(await page.locator('#theme').getAttribute('aria-label'),'Theme: Auto. Switch theme');
assert.ok(await page.locator('#chart .atlas-row').first().locator('.point-tip.tip-below').count()>0);
const source=page.locator('#chart-source a');
assert.equal(await source.getAttribute('target'),'_blank');
assert.equal(await source.getAttribute('rel'),'noopener noreferrer');
await page.locator('#metric').selectOption({index:0});
assert.equal(await page.locator('#chart .atlas-row').count(),2);
assert.equal(await page.locator('#chart .score-point').count(),10);
assert.ok(await page.locator('#chart .chip-tile.unmeasured').count()>0);
assert.equal(await page.locator('#chart .atlas-range').count(),2);
assert.match(await page.locator('#chart-notice').innerText(),/Reference only/);
assert.match(await page.locator('h1').evaluate(n=>getComputedStyle(n).fontFamily),/Geist/);
assert.match(await page.locator('.summary-value').first().evaluate(n=>getComputedStyle(n).fontFamily),/Geist Mono/);
assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(243, 244, 246)');
assert.equal(await page.locator('#vendor-tabs button[aria-pressed="true"]').evaluate(n=>getComputedStyle(n).borderRadius),'999px');
const fontStatus=await page.evaluate(async()=>{
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,8000))]);
  return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family);
});
console.log('Loaded web font faces:',JSON.stringify([...new Set(fontStatus)]),'(fallbacks are supported if network unavailable)');
await mkdir('artifacts',{recursive:true});
await page.screenshot({path:'artifacts/desktop-light.png',fullPage:true});
await page.locator('#vendor-tabs [data-vendor="Apple"]').click();
assert.match(await page.locator('#chart').innerText(),/No benchmark scores/);
const bestDataset=await page.locator('#metric option').evaluateAll(options=>options.map(option=>({
  id:option.value,count:Number(option.textContent.match(/\((\d+) results\)$/)?.[1]||0),
})).sort((a,b)=>b.count-a.count)[0]);
await page.getByRole('button',{name:/^Switch to /}).press('Enter');
assert.equal(await page.locator('#metric').inputValue(),bestDataset.id);
assert.equal(await page.locator('#chart .score-point').count(),bestDataset.count);
await page.locator('#metric').selectOption('reference:dataset:blender-4.3-apple-gpu');
assert.equal(await page.locator('#chart .score-point').count(),5);
assert.match(await page.locator('#chart-notice').innerText(),/Selected explicit GPU-core/);
await page.locator('#metric').selectOption({index:0});
await page.getByRole('button',{name:'View catalog',exact:true}).click();
assert.ok(await page.locator('#chart .chip-tile').count()>0);
await page.locator('#chart .chip-tile').first().click();
assert.equal(await page.locator('#comparison .compare-card').count(),1);
assert.equal(await page.locator('#rows tr.is-selected input:checked').count(),1);
await page.locator('#share').click();
await page.locator('#compare-share-status').getByText(/Link copied|Open shareable link/).waitFor();
await page.locator('#chart-share').click();
await page.locator('#share-status').getByText(/Link copied|Open shareable link/).waitFor();
await page.reload({waitUntil:'domcontentloaded'});
await page.locator('#comparison .compare-card').first().waitFor();
assert.equal(await page.locator('#comparison .compare-card').count(),1);
await page.locator('#clear').click();
await page.locator('#vendor-tabs [data-vendor="NVIDIA"]').click();
await page.locator('[data-mode="benchmark"]').click();
await page.locator('#theme').click();
await page.locator('#theme').click();
assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
assert.equal(await page.locator('#theme').getAttribute('aria-label'),'Theme: Dark. Switch theme');
assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(10, 11, 13)');
await page.screenshot({path:'artifacts/desktop-dark.png',fullPage:true});
for(const width of [850,640,540,390]){
  await page.setViewportSize({width,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),`Unexpected page-level horizontal overflow at ${width}px`);
  assert.ok(await page.locator('.toolbar').evaluate(n=>n.scrollWidth<=n.clientWidth+1),`Toolbar overflow at ${width}px`);
  assert.ok(await page.getByRole('link',{name:'Methodology',exact:true}).isVisible());
  assert.equal(await page.locator('#metric-field').evaluate(n=>getComputedStyle(n).gridColumn),width>540?'1 / -1':'auto');
  if(width<=640)assert.equal(await page.locator('#search').evaluate(n=>getComputedStyle(n).fontSize),'16px');
}
const mobilePoint=page.locator('#chart [data-point="nvidia-5090"]');
await page.keyboard.press('Tab');
await mobilePoint.focus();
await page.waitForFunction(()=>{
  const tip=document.querySelector('.score-point:focus-visible .point-tip')?.getBoundingClientRect();
  const scroll=document.querySelector('#chart-scroll').getBoundingClientRect();
  return tip?.width>0&&tip.left>=scroll.left-1&&tip.right<=scroll.right+1
    &&tip.top>=scroll.top-1&&tip.bottom<=scroll.bottom+1;
});
await page.screenshot({path:'artifacts/mobile-dark.png',fullPage:true});
await page.locator('#vendor-tabs [data-vendor="AMD"]').click();
await page.locator('#metric').selectOption('reference:dataset:blender-4.3-zluda');
assert.ok(await page.locator('.atlas-row').evaluateAll(rows=>rows.every(row=>{
  const points=[...row.querySelectorAll('.score-point')],label=row.querySelector('.atlas-range-end');
  const max=points.at(-1),bounds=label.getBoundingClientRect();
  return label.style.top===max.style.top&&bounds.left>max.getBoundingClientRect().right
    &&bounds.right<=row.getBoundingClientRect().right;
})));
assert.deepEqual(await page.locator('#metric optgroup').evaluateAll(groups=>groups.map(group=>group.label)),[
  'GPU Rendering & Gaming','CPU Rendering & Inference','AI Accelerators (System-level)',
]);
await page.locator('#vendor-tabs [data-vendor=""]').click();
await page.locator('#metric').selectOption('reference:dataset:blender-5.3-gpu');
await page.locator('#category').selectOption('CPU');
assert.equal(await page.locator('#metric').inputValue(),'reference:dataset:blender-5.3-cpu');
assert.ok(await page.locator('#chart .score-point').count()>0);
await page.locator('#category').selectOption('SoC');
assert.equal(await page.locator('#metric').inputValue(),'reference:dataset:blender-5.3-cpu');
await page.locator('[data-mode="catalog"]').click();
const gpuShortcut=page.getByRole('button',{name:'GPU',exact:true});
const cpuShortcut=page.getByRole('button',{name:'CPU',exact:true});
await gpuShortcut.focus();
await page.keyboard.press('Tab');
assert.ok(await cpuShortcut.evaluate(n=>n.matches(':focus-visible')&&getComputedStyle(n).outlineStyle==='solid'));
await page.keyboard.press('Enter');
assert.equal(await cpuShortcut.getAttribute('aria-pressed'),'true');
assert.equal(await page.locator('#category').inputValue(),'CPU');
assert.ok(await page.locator('#chart .score-point').count()>0);
const acceleratorShortcut=page.getByRole('button',{name:'AI Accelerator',exact:true});
await acceleratorShortcut.click();
assert.equal(await acceleratorShortcut.getAttribute('aria-pressed'),'true');
assert.equal(await page.locator('#category').inputValue(),'Accelerator');
assert.ok(await page.locator('#chart .score-point').count()>0);
assert.deepEqual(errors,[]);
console.log('Browser smoke passed');
}finally{await browser.close();}
