import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,relative,isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
const suites=new Set(['cpu_v6','cpu_v7','gpu_v6','gpu_v7','ai_v1','ai_v2']);
export function requestURL(suite,query,page=1,perPage=20){
  if(!suites.has(suite)||typeof query!=='string'||!query.trim()||query.length>250||!Number.isInteger(page)||page<1||!Number.isInteger(perPage)||perPage<1||perPage>100)throw Error('Invalid suite, query or pagination');
  const u=new URL('https://browser.geekbench.com/api/v1/'+suite+'/search');
  u.search=new URLSearchParams({query:query.trim(),sort_field:'created_at',sort_direction:'desc',page:String(page),per_page:String(perPage)}).toString();return u;
}
export async function searchPage(suite,query,{key,page=1,perPage=20,fetcher=fetch}={}){
  if(typeof key!=='string'||!key.trim())throw Error('Set GEEKBENCH_API_KEY in your local environment');
  const url=requestURL(suite,query,page,perPage);
  const response=await fetcher(url,{headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('Geekbench API HTTP '+response.status+(response.status===429?' (rate limited; retry later)':''));
  return {suite,query,page,perPage,sourceUrl:url.href,retrievedAt:new Date().toISOString(),status:'private-staging-only',payload:await response.json()};
}
export function stagingPath(name,root=process.cwd()){
  if(!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,100}\.json$/.test(name))throw Error('Output must be a plain JSON filename');
  const dir=resolve(root,'.data-cache','geekbench'),path=resolve(dir,name),rel=relative(dir,path);
  if(isAbsolute(rel)||rel.startsWith('..'))throw Error('Invalid output path');return path;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [suite,query,name,page='1',limit='20']=process.argv.slice(2);
  if(!suite||!query||!name)throw Error('Usage: npm run fetch:geekbench -- cpu_v7 "AMD Ryzen" results.json [page] [perPage]');
  const file=stagingPath(name);const result=await searchPage(suite,query,{key:process.env.GEEKBENCH_API_KEY,page:Number(page),perPage:Number(limit)});
  await mkdir(dirname(file),{recursive:true});await writeFile(file,JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});console.log('Private staging file written: '+file);
}
