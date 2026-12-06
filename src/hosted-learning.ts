import type { Data,Row } from './domain';
import { isPublicCourse,isPublicLearning,isPublicModule } from './public-learning-access';
import { assignmentReleased } from './assignment-scheduling';

export type HostedLearning=Pick<Data,'courses'|'batches'|'lessons'|'assignments'|'lessonNotes'|'flashcardDecks'> & {version:1;publishedAt:string;coursesComplete?:boolean};
let pending:Promise<HostedLearning|null>|undefined,loadedAt=0;
export function validHostedLearning(value:unknown):value is HostedLearning{
 const row=value as HostedLearning;
 return !!row&&row.version===1&&typeof row.publishedAt==='string'&&['courses','batches','lessons','assignments','lessonNotes','flashcardDecks'].every(key=>Array.isArray(row[key as keyof HostedLearning]));
}
/** Hosting has a separate delivery path from Firestore; only an allowlisted public export belongs here. */
export async function readHostedLearning():Promise<HostedLearning|null>{
 if(!pending||Date.now()-loadedAt>60000){loadedAt=Date.now();pending=(async()=>{try{const response=await fetch('/published-learning/catalog.json',{cache:'no-cache'});if(!response.ok)return null;const row:unknown=await response.json();return validHostedLearning(row)?row:null;}catch{return null;}})();}
 return pending;
}
export function resetHostedLearning(){pending=undefined;loadedAt=0;}
export function hostedScope(data:HostedLearning|null,courseId:string,batchId:string){
 if(!data||!isPublicCourse(data.courses.find(c=>c.id===courseId))||batchId&&!isPublicModule(data,data.batches.find(b=>b.id===batchId&&b.courseId===courseId)))return {lessons:[] as Row[],assignments:[] as Row[]};
 const inScope=(row:Row)=>row.courseId===courseId&&(!row.batchId||row.batchId===batchId||!!batchId&&row.batchIds?.includes(batchId))&&isPublicLearning(data,row);
 return {lessons:data.lessons.filter(row=>row.published===true&&inScope(row)),assignments:data.assignments.filter(row=>assignmentReleased(row)&&inScope(row))};
}
export function hostedRecord(data:HostedLearning|null,kind:'lesson'|'quiz'|'flashcards',id:string):Row|null{
 if(!data)return null;
 const rows=kind==='lesson'?data.lessons:kind==='quiz'?data.assignments:data.flashcardDecks;
 const row=rows.find(r=>r.id===id);
 if(!row||row.published!==true||!isPublicLearning(data,row)||kind==='quiz'&&!assignmentReleased(row))return null;
 if(kind==='flashcards'&&!data.lessons.some(l=>l.id===row.lessonId&&l.published===true&&isPublicLearning(data,l)))return null;
 return {...row,publicFree:true};
}
