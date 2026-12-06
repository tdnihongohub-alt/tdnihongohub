import type { Data,Row } from './domain';

export function activeTeachingRecord(row:Row){return row.active!==false&&!row.deleted&&!row.retiredAt;}
export function activeCourses(data:Data){return data.courses.filter(activeTeachingRecord);}
export function activeModules(data:Data){
 const courses=new Set(activeCourses(data).map(course=>course.id));
 return data.batches.filter(module=>activeTeachingRecord(module)&&courses.has(module.courseId));
}
