import { activeModules } from './active-teaching';
import { canOpenModule, paidModule } from './course-enrollment';
import type { Data, Row } from './domain';
import type { Field } from './ui';

export function paymentModules(data:Data,studentId:string):Row[]{
 if(!data.students.some(s=>s.id===studentId&&s.active!==false&&!s.deleted))return [];
 return activeModules(data).filter(module=>{
  if(!paidModule(data,module))return false;
  const enrolment=data.enrollments.find(e=>e.studentId===studentId&&e.batchId===module.id);
  // A payment hold must still allow a teacher to collect the overdue fee.
  return enrolment?enrolment.status==='active'||enrolment.status==='suspended'&&enrolment.autoPaymentSuspended===true:canOpenModule(data,studentId,module);
 }).sort((a,b)=>String(a.name).localeCompare(String(b.name),undefined,{numeric:true}));
}

export function paymentModuleFields(data:Data,original?:Row):Field[]{
 return [
  {name:'studentId',label:'Student',type:'select',required:true,reset:['batchId'],options:[{value:'',label:'Choose a student'},...data.students.filter(s=>!s.deleted||s.id===original?.studentId).map(s=>({value:s.id,label:s.fullName||s.id}))]},
  {name:'batchId',label:'Enrolled paid module',type:'select',required:true,disabled:v=>!v.studentId,choices:v=>{
   const modules=paymentModules(data,v.studentId);
   const choices=modules.map(module=>({value:module.id,label:`${module.name} · ${data.courses.find(c=>c.id===module.courseId)?.title||'Course'}${data.enrollments.some(e=>e.studentId===v.studentId&&e.batchId===module.id&&e.status==='suspended')?' (payment hold)':''}`}));
   // Keep the existing allocation editable without offering other removed memberships.
   if(original&&original.studentId===v.studentId&&original.batchId&&!choices.some(c=>c.value===original.batchId))choices.push({value:original.batchId,label:`${data.batches.find(b=>b.id===original.batchId)?.name||original.batchId} (existing payment record)`});
   return [{value:'',label:!v.studentId?'Choose a student first':choices.length?'Choose an enrolled paid module':'No enrolled paid modules'},...choices];
  },help:'Only this student’s enrolled paid modules are listed. Payment holds can still be settled.'},
 ];
}
