import { key } from './domain';
import type { Data, Row, Table } from './domain';

type Change = {table:Table;row:Row};

export function retirementStudentIds(data:Data,table:'courses'|'batches',source:Row){
 const enrolments=data.enrollments.filter(e=>e.status==='active'&&(table==='courses'?e.courseId===source.id:e.batchId===source.id));
 const courseId=table==='courses'?source.id:source.courseId;
 const grants=data.courseAccess.filter(a=>a.courseId===courseId&&(table==='courses'||a.allModules));
 return [...new Set([...enrolments.map(e=>e.studentId),...grants.map(a=>a.studentId)])].filter(id=>data.students.some(s=>s.id===id&&s.active&&!s.deleted));
}

// Retire the catalogue record after access moves. Old IDs and teaching/payment history remain readable to the teacher.
export function courseModuleRetirement(data:Data,table:'courses'|'batches',source:Row,destinationId=''):Change[]{
 const students=retirementStudentIds(data,table,source);
 const destination=table==='courses'?data.courses.find(c=>c.id===destinationId&&c.active&&!c.deleted):data.batches.find(b=>b.id===destinationId&&b.active&&!b.deleted&&data.courses.some(c=>c.id===b.courseId&&c.active&&!c.deleted));
 if(destinationId&&(!destination||destination.id===source.id))throw Error('Choose another active destination.');
 if(students.length&&!destination)throw Error(`Choose an active ${table==='courses'?'course':'module'} for the affected students.`);
 const changes:Change[]=[];
 const put=(table:Table,row:Row)=>changes.push({table,row});
 const at=new Date().toISOString();
 const targetCourseId=table==='courses'?destination?.id:destination?.courseId;
 for(const studentId of students){
  if(targetCourseId&&targetCourseId!==(table==='courses'?source.id:source.courseId)){
   const previous=data.courseAccess.find(a=>a.studentId===studentId&&a.courseId===targetCourseId);
   const sourceGrant=data.courseAccess.find(a=>a.studentId===studentId&&a.courseId===(table==='courses'?source.id:source.courseId));
   const sourceActive=sourceGrant?.active===true||data.enrollments.some(e=>e.studentId===studentId&&e.status==='active'&&(table==='courses'?e.courseId===source.id:e.batchId===source.id));
   put('courseAccess',{...previous,id:key(studentId,targetCourseId),studentId,courseId:targetCourseId,allModules:previous?.allModules===true,membership:true,active:!previous?.autoPaymentBlocked&&sourceActive,autoPaymentBlocked:!!previous?.autoPaymentBlocked});
  }
 }
 for(const enrolment of data.enrollments.filter(e=>e.status==='active'&&(table==='courses'?e.courseId===source.id:e.batchId===source.id))){
  put('enrollments',{...enrolment,status:'suspended',autoPaymentSuspended:false,suspensionReason:'transferred',transferredTo:destinationId,transferredAt:at});
  if(table==='batches'&&destination){
   const prior=data.enrollments.find(e=>e.studentId===enrolment.studentId&&e.batchId===destination.id);
   if(prior?.status!=='active')put('enrollments',{...prior,id:key(enrolment.studentId,destination.id),studentId:enrolment.studentId,batchId:destination.id,courseId:destination.courseId,status:'active',joinedOn:prior?.joinedOn||at.slice(0,10),autoPaymentSuspended:false});
  }
 }
 if(table==='courses'){
  for(const grant of data.courseAccess.filter(a=>a.courseId===source.id&&a.active))put('courseAccess',{...grant,active:false,transferredTo:destinationId,transferredAt:at});
  for(const module of data.batches.filter(b=>b.courseId===source.id&&!b.deleted))put('batches',{...module,active:false,deleted:true,retiredAt:at,transferredTo:destinationId});
 }else if(destination&&destination.courseId!==source.courseId&&!data.batches.some(b=>b.id!==source.id&&b.courseId===source.courseId&&b.active&&!b.deleted)){
  for(const grant of data.courseAccess.filter(a=>a.courseId===source.courseId&&a.active&&students.includes(a.studentId)))put('courseAccess',{...grant,active:false,transferredTo:destination.id,transferredAt:at});
 }
 put(table,{...source,active:false,deleted:true,retiredAt:at,transferredTo:destinationId});
 return changes;
}
