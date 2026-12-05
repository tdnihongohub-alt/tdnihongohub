import { describe, expect, it } from 'vitest';
import { accessAfterModuleEnrollment, canOpenModule, courseEnrollmentRow, paidModule } from '../src/course-enrollment';
import { emptyData, key } from '../src/domain';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'al',title:'A/L Squad',access:'free',published:true,active:true,monthlyFee:0},{id:'n4',title:'N4',access:'free',published:true,active:true}];
 data.students=[{id:'s',fullName:'Student',active:true}];
 data.studentLinks=[{id:'u',studentId:'s'}];
 data.savedCourses=[{id:'u_al',uid:'u',courseId:'al'}];
 data.batches=[
  {id:'culture',courseId:'al',name:'Culture',access:'free',monthlyFee:0,active:true},
  {id:'theory',courseId:'al',name:'Theory',access:'paid',monthlyFee:5000,active:true},
  {id:'paper',courseId:'al',name:'Paper',access:'paid',monthlyFee:5000,active:true},
  {id:'n4-class',courseId:'n4',name:'N4 class',access:'paid',monthlyFee:3000,active:true},
 ];
 return data;
}

describe('free course with teacher-assigned paid modules',()=>{
 it('opens a free module while keeping paid Theory and Paper locked',()=>{
  const data=fixture();
  expect(paidModule(data,data.batches[0])).toBe(false);
  expect(paidModule(data,data.batches[1])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[0])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[1])).toBe(false);
  expect(canOpenModule(data,'s',data.batches[2])).toBe(false);
 });
 it('opens free modules without following the course, while paid modules stay locked',()=>{
  const data=fixture();
  data.savedCourses=[];
  expect(canOpenModule(data,'',data.batches[0])).toBe(true);
  expect(canOpenModule(data,'',data.batches[1])).toBe(false);
  data.savedCourses=[{id:'u_al',uid:'u',courseId:'al'}];
  expect(canOpenModule(data,'s',data.batches[0])).toBe(true);
 });
 it('does not turn a free course enrolment into paid module access',()=>{
  const data=fixture();
  data.courseAccess=[courseEnrollmentRow(data,'s','al')];
  expect(data.courseAccess[0]).toMatchObject({allModules:false,membership:true,active:true});
  expect(canOpenModule(data,'s',data.batches[0])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[1])).toBe(false);
 });
 it('allows a free membership during a paid module payment hold without restoring that module',()=>{
  const data=fixture();
  data.enrollments=[{id:key('s','theory'),studentId:'s',courseId:'al',batchId:'theory',status:'suspended',autoPaymentSuspended:true}];
  data.courseAccess=[courseEnrollmentRow(data,'s','al')];
  expect(canOpenModule(data,'s',data.batches[0])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[1])).toBe(false);
 });
 it('assigns Theory alone and preserves course membership when it is paused',()=>{
  const data=fixture();
  const membership=courseEnrollmentRow(data,'s','al');
  const theory={id:key('s','theory'),studentId:'s',courseId:'al',batchId:'theory',status:'active'};
  data.courseAccess=[accessAfterModuleEnrollment(membership,theory,[])];
  data.enrollments=[theory];
  expect(canOpenModule(data,'s',data.batches[1])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[2])).toBe(false);
  data.enrollments=[{...theory,status:'suspended'}];
  data.courseAccess=[accessAfterModuleEnrollment(data.courseAccess[0],data.enrollments[0],[theory])];
  expect(data.courseAccess[0].active).toBe(true);
  expect(canOpenModule(data,'s',data.batches[0])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[1])).toBe(false);
 });
 it('keeps Theory, Paper and another course module as separate paid memberships',()=>{
  const data=fixture();
  data.courseAccess=[courseEnrollmentRow(data,'s','al'),courseEnrollmentRow(data,'s','n4')];
  for(const module of [data.batches[1],data.batches[2],data.batches[3]]){
   const row={id:key('s',module.id),studentId:'s',courseId:module.courseId,batchId:module.id,status:'active'};
   data.courseAccess=data.courseAccess.map(access=>access.courseId===module.courseId?accessAfterModuleEnrollment(access,row,data.enrollments):access);
   data.enrollments.push(row);
  }
  expect(data.courseAccess.every(access=>access.allModules===false)).toBe(true);
  expect(data.batches.slice(1).every(module=>canOpenModule(data,'s',module))).toBe(true);
  data.enrollments[0]={...data.enrollments[0],status:'suspended'};
  expect(canOpenModule(data,'s',data.batches[1])).toBe(false);
  expect(canOpenModule(data,'s',data.batches[2])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[3])).toBe(true);
 });
 it('does not give every module when a legacy paid course receives a new free membership',()=>{
  const data=fixture();
  data.courses[1].access='paid';
  data.courseAccess=[courseEnrollmentRow(data,'s','n4')];
  expect(data.courseAccess[0]).toMatchObject({allModules:false,membership:true});
  expect(canOpenModule(data,'s',data.batches[3])).toBe(false);
 });
 it('keeps an existing teacher-granted whole-course paid enrolment',()=>{
  const data=fixture();
  data.courseAccess=[{id:'s_al',studentId:'s',courseId:'al',allModules:true,active:true}];
  expect(canOpenModule(data,'s',data.batches[1])).toBe(true);
  expect(canOpenModule(data,'s',data.batches[2])).toBe(true);
  data.courseAccess[0].active=false;
  expect(canOpenModule(data,'s',data.batches[1])).toBe(false);
 });
});
