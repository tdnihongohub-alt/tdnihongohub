import { describe,it,expect } from 'vitest';
import { runRankWorker } from '../scripts/performance-rank-worker';
import { encode } from '../scripts/student-access-worker';

function database(){
 const rows:Record<string,any[]>={courses:[{id:'c',active:true,access:'free'}],batches:[{id:'m',courseId:'c',active:true,access:'paid'}],students:[{id:'s',fullName:'Private learner',active:true}],enrollments:[{id:'e',studentId:'s',courseId:'c',batchId:'m',status:'active'}],courseAccess:[{id:'a',studentId:'s',courseId:'c',active:true}],attendance:[{id:'r',studentId:'s',batchId:'m',date:'2026-12-18',status:'Present'}]};
 const commits:any[]=[];let fail=false;
 const fetcher=async(url:any,options:any)=>{
  const body=JSON.parse(options.body);
  if(String(url).endsWith(':runQuery')){if(fail)return {ok:false,status:429,json:async()=>({})};const table=body.structuredQuery.from[0].collectionId;return {ok:true,json:async()=>(rows[table]||[]).map(({id,...row})=>({document:{name:`projects/td-nihongo-hub/databases/(default)/documents/${table}/${id}`,fields:Object.fromEntries(Object.entries(row).map(([key,value])=>[key,encode(value)])),updateTime:'2026-12-18T00:00:00Z'}}))};}
  commits.push(body.writes);return {ok:true,json:async()=>({})};
 };
 return {fetcher:fetcher as typeof fetch,commits,setFail:()=>{fail=true;}};
}
describe('private daily module places worker',()=>{
 it('previews without writes and commits only private result snapshots',async()=>{
  const db=database(),args={projectId:'td-nihongo-hub',token:'test-token',fetcher:db.fetcher,now:Date.parse('2026-12-18T07:00:00Z')};
  expect(await runRankWorker(args)).toEqual({preview:true,changes:1});expect(db.commits).toEqual([]);
  expect(await runRankWorker({...args,apply:true})).toEqual({applied:1});
  const write=db.commits[0][0];expect(write.update.name).toContain('/studentAlerts/performance-s_m');expect(write.update.fields.audience).toEqual({stringValue:'student'});expect(write.currentDocument).toEqual({exists:false});expect(JSON.stringify(write)).not.toContain('Private learner');
 });
 it('stops before writes when the source library is unavailable',async()=>{
  const db=database();db.setFail();await expect(runRankWorker({projectId:'td-nihongo-hub',token:'test-token',fetcher:db.fetcher,apply:true})).rejects.toThrow('429');expect(db.commits).toEqual([]);
 });
});
