import type { Data,Row } from './domain';
export const isPublicCourse=(course:Row|undefined)=>!!course&&course.published===true&&course.active!==false&&!course.deleted&&course.access==='free';
export function isPublicModule(data:Pick<Data,'courses'|'batches'>,module:Row|undefined){return !!module&&module.active===true&&!module.deleted&&module.access!=='paid'&&Number(module.monthlyFee||0)===0&&isPublicCourse(data.courses.find(c=>c.id===module.courseId));}
export function isPublicLearning(data:Pick<Data,'courses'|'batches'>,row:Row|undefined){
 if(!row||!isPublicCourse(data.courses.find(c=>c.id===row.courseId))||row.access==='paid'||Number(row.monthlyFee||0)>0)return false;
 const ids=Array.isArray(row.batchIds)&&row.batchIds.length?row.batchIds:row.batchId?[row.batchId]:[];
 return !ids.length||ids.some((id:string)=>isPublicModule(data,data.batches.find(b=>b.id===id&&b.courseId===row.courseId)));
}
