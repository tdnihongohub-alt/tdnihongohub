import { hostedScope,readHostedLearning } from './hosted-learning';
import { collection,getDocs,query,where } from '@firebase/firestore/lite';
import { publicDb } from './firebase';
import type { Data,Row } from './domain';
import { isPublicCourse,isPublicModule } from './public-learning-access';
import { cachedFreeScope,forgetFreeScope,rememberFreeScope } from './public-learning-cache';
import { publicAccessDenied } from './shared-offline';

export async function readFreeLearningScope(data:Pick<Data,'courses'|'batches'>,courseId:string,batchId:string,assignmentsOnly=false){
 const allowed=isPublicCourse(data.courses.find(c=>c.id===courseId))&&(!batchId||isPublicModule(data,data.batches.find(b=>b.id===batchId&&b.courseId===courseId)));
 if(!allowed)return {lessons:[] as Row[],assignments:[] as Row[],unavailable:false,saved:false};
 let unavailable=false,saved=false;
 const hosted=hostedScope(await readHostedLearning(),courseId,batchId);
 const fallback=async(table:'lessons'|'assignments')=>{const rows=[...new Map([...cachedFreeScope(table,courseId,batchId),...hosted[table]].map(row=>[row.id,row])).values()];saved ||= rows.length>0;return rows;};
 async function read(table:'lessons'|'assignments'):Promise<Row[]>{
  if(!publicDb){unavailable=true;return fallback(table);}
  try{const filters=[where('courseId','==',courseId),where('batchId','==',batchId),where('published','==',true),...(table==='assignments'?[where('releaseAt','<=',Date.now()-60000)]:[])];const result=await getDocs(query(collection(publicDb,table),...filters));const rows=result.docs.map(d=>({...d.data(),id:d.id}));rememberFreeScope(table,courseId,batchId,rows);return [...new Map([...hosted[table].filter(row=>row.hostingOnly===true),...rows].map(row=>[row.id,row])).values()];}
  catch(error){unavailable=true;if(publicAccessDenied(error)){forgetFreeScope(table,courseId,batchId);return [];}return fallback(table);}
 }
 const [lessons,assignments]=await Promise.all([assignmentsOnly?Promise.resolve([] as Row[]):read('lessons'),read('assignments')]);return {lessons,assignments,unavailable,saved};
}
