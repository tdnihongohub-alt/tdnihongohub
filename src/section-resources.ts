import { lessonQuizIds } from './lesson-activities';
import type { Data,Row } from './domain';
import { assignmentAppliesToBatch,assignmentBatchScoped } from './assignment-audience';
import { sectionLabel } from './weekly-learning';
export type ResourceKind='notes'|'video'|'quiz';
export function resourceSectionKey(row:Row){return (row.lessonMonth?row.lessonMonth+'|':'')+(row.sectionType||'week')+':'+(Number(row.weekNumber)>0?row.weekNumber:row.id);}
function scoped(data:Data,current:Row){return data.lessons.filter(l=>l.courseId===current.courseId&&(!l.batchId||l.batchId===(current.batchId||'')));}
export function resourceSections(data:Data,current:Row){
 const rows=[current,...scoped(data,current).filter(l=>l.id!==current.id)];
 return [...new Map(rows.map(l=>[resourceSectionKey(l),{key:resourceSectionKey(l),label:`${l.lessonMonth?l.lessonMonth+' · ':''}${sectionLabel(l)}${l.weekNumber?' '+l.weekNumber:''} · ${l.weekTitle||l.title||'This section'}`}])).values()];
}
export function linkedResourceSection(data:Data,current:Row,kind:ResourceKind,value:string){
 if(!value||value.startsWith('__'))return resourceSectionKey(current);
 const lesson=kind==='quiz'?scoped(data,current).find(l=>l.id===data.assignments.find(a=>a.id===value)?.lessonId||lessonQuizIds(l).includes(value)):scoped(data,current).find(l=>l.id===value);
 return lesson?resourceSectionKey(lesson):resourceSectionKey(current);
}
export function sectionResourceOptions(data:Data,current:Row,kind:ResourceKind,section:string,value=''){
 const lessons=scoped(data,current).filter(l=>resourceSectionKey(l)===section);
 const ids=new Set(lessons.map(l=>l.id));if(resourceSectionKey(current)===section)ids.add(current.id);
 if(kind==='quiz'){
  const eligible=data.assignments.filter(a=>a.kind==='form'&&a.courseId===current.courseId&&(current.batchId?assignmentAppliesToBatch(a,current.batchId):!assignmentBatchScoped(a)));
  return eligible.filter(a=>ids.has(a.lessonId)||lessons.some(l=>lessonQuizIds(l).includes(a.id))||a.id===value).map(a=>({value:a.id,label:a.title+(a.published?'':' (draft)')}));
 }
 return scoped(data,current).filter(l=>l.id!==current.id&&(resourceSectionKey(l)===section||l.id===value)&&(kind==='video'?!!l.recordingUrl||l.id===value:!!(l.hasManagedNotes||l.notes)||l.id===value)).map(l=>({value:l.id,label:(l.recordingTitle||l.title)+(l.published?'':' (draft)')}));
}
