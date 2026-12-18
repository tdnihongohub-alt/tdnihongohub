import { emptyData } from '../src/domain';
import type { Table } from '../src/domain';
import { decode,encode } from './student-access-worker';
import { performanceRankingChanges } from '../src/performance-rankings';

const sourceTables:Table[]=['courses','batches','students','studentLinks','enrollments','courseAccess','savedCourses','lessons','flashcardDecks','assignments','attendance','submissions','taskProgress','progress','studentAlerts'];
export async function runRankWorker({projectId,token,apply=false,now=Date.now(),fetcher=fetch}:{projectId:string;token:string;apply?:boolean;now?:number;fetcher?:typeof fetch}){
 if(projectId!=='td-nihongo-hub'||!token)throw Error('Use the intended project and a short-lived access token.');
 const resource=`projects/${projectId}/databases/(default)/documents`,base='https://firestore.googleapis.com/v1/'+resource,data=emptyData(),documents=new Map<string,any>();
 async function api(suffix:string,body:unknown){const response=await fetcher(base+suffix,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});const result=await response.json();if(!response.ok)throw Error('Rank refresh failed: '+response.status);return result;}
 for(const table of sourceTables){
  const result=await api(':runQuery',{structuredQuery:{from:[{collectionId:table}],limit:5001}});
  const rows=result.filter((r:any)=>r.document).map((r:any)=>r.document);if(rows.length>5000)throw Error('Too many records for a safe daily rank refresh.');
  data[table]=rows.map((document:any)=>{documents.set(document.name,document);return {id:document.name.split('/').pop(),...Object.fromEntries(Object.entries(document.fields||{}).map(([key,value])=>[key,decode(value as any)]))};});
 }
 const changes=performanceRankingChanges(data,now);if(!apply)return {preview:true,changes:changes.length};
 // Each private snapshot is conditional, so a newer teacher calculation wins a race.
 for(let i=0;i<changes.length;i+=200){const writes=changes.slice(i,i+200).map(change=>{
  const {id,...row}=change.row,name=resource+'/studentAlerts/'+id,current=documents.get(name);
  return {update:{name,fields:Object.fromEntries(Object.entries(row).map(([key,value])=>[key,encode(value)]))},currentDocument:current?{updateTime:current.updateTime}:{exists:false}};
 });await api(':commit',{writes});}
 return {applied:changes.length};
}
