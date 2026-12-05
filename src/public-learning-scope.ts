import { collection,getDocs,query,where } from '@firebase/firestore/lite';
import { publicDb } from './firebase';
import type { Data,Row } from './domain';
import { isPublicCourse,isPublicModule } from './public-learning-access';
import { cachedFreeScope,forgetFreeScope,rememberFreeScope } from './public-learning-cache';
import { publicAccessDenied } from './shared-offline';

export async function readFreeLearningScope(data:Pick<Data,'courses'|'batches'>,courseId:string,batchId:string,assignmentsOnly=false){
 const allowed=isPublicCourse(data.courses.find(c=>c.id===courseId))&&(!batchId||isPublicModule(data,data.batches.find(b=>b.id===batchId&&b.courseId===courseId)));
 if(!allowed)return {lessons:[] as Row[],assignments:[] as Row[]};
 async function read(table:'lessons'|'assignments'):Promise<Row[]>{
  if(!publicDb)return cachedFreeScope(table,courseId,batchId);
  try{const filters=[where('courseId','==',courseId),where('batchId','==',batchId),where('published','==',true),...(table==='assignments'?[where('releaseAt','<=',Date.now()-60000)]:[])];const result=await getDocs(query(collection(publicDb,table),...filters));const rows=result.docs.map(d=>({...d.data(),id:d.id}));rememberFreeScope(table,courseId,batchId,rows);return rows;}
  catch(error){if(publicAccessDenied(error)){forgetFreeScope(table,courseId,batchId);return [];}return cachedFreeScope(table,courseId,batchId);}
 }
 const [lessons,assignments]=await Promise.all([assignmentsOnly?Promise.resolve([] as Row[]):read('lessons'),read('assignments')]);return {lessons,assignments};
}
