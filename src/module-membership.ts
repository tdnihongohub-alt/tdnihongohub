import { activeModules } from './active-teaching';
import { accessAfterModuleEnrollment,canOpenModule,paidModule } from './course-enrollment';
import { key,monthNow,today } from './domain';
import type { Data,Row,Table } from './domain';
import { manualEnrollmentChange } from './student-access-policy';

export type MembershipChange={table:Table;row:Row};

/** Revoke one paid module, retaining attendance, fees, payments, submissions and other memberships. */
export function removePaidMembershipChanges(data:Data,studentId:string,moduleId:string):MembershipChange[]{
 const module=activeModules(data).find(row=>row.id===moduleId);
 if(!module||!paidModule(data,module)||!canOpenModule(data,studentId,module))throw Error('This student does not have access to the selected paid module. Refresh the student record.');
 const grant=data.courseAccess.find(row=>row.studentId===studentId&&row.courseId===module.courseId);
 const existing=data.enrollments.find(row=>row.studentId===studentId&&row.batchId===moduleId);
 const changes:MembershipChange[]=[];
 if(grant?.allModules===true&&grant.active===true){
  // Replace an old whole-course paid grant with explicit grants for the other modules.
  changes.push({table:'courseAccess',row:{...grant,allModules:false,membership:true,active:true}});
  for(const other of activeModules(data).filter(row=>row.courseId===module.courseId&&row.id!==moduleId&&paidModule(data,row))){
   const prior=data.enrollments.find(row=>row.studentId===studentId&&row.batchId===other.id);
   if(prior)continue; // Keep payment holds and teacher suspensions untouched.
   changes.push({table:'enrollments',row:{id:key(studentId,other.id),studentId,courseId:other.courseId,batchId:other.id,status:'active',joinedOn:today(),billingStartMonth:monthNow()}});
  }
 }
 if(existing?.status==='active'){
  const suspended=manualEnrollmentChange({...existing,status:'suspended'});
  changes.push({table:'enrollments',row:suspended});
  if(!changes.some(change=>change.table==='courseAccess'))changes.push({table:'courseAccess',row:accessAfterModuleEnrollment(grant,suspended,data.enrollments)});
 }
 if(!changes.length)throw Error('No active membership could be removed. Refresh the student record.');
 return changes;
}
