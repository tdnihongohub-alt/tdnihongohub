import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { courseModuleRetirement } from '../src/course-module-retirement';

describe('course and module removal',()=>{
 it('moves course access and leaves payment history attached to the old course',()=>{
  const data=emptyData();
  data.courses=[{id:'old',title:'Old',active:true},{id:'new',title:'New',active:true}];
  data.batches=[{id:'old-module',courseId:'old',active:true}];
  data.students=[{id:'s',active:true}];
  data.courseAccess=[{id:'s_old',studentId:'s',courseId:'old',active:true,allModules:true}];
  data.payments=[{id:'payment',studentId:'s',batchId:'old-module',courseId:'old',amount:5000}];
  const plan=courseModuleRetirement(data,'courses',data.courses[0],'new');
  expect(plan.find(c=>c.table==='courseAccess'&&c.row.id==='s_new')?.row.active).toBe(true);
  expect(plan.find(c=>c.table==='courseAccess'&&c.row.id==='s_new')?.row.allModules).toBe(false);
  expect(plan.find(c=>c.table==='courseAccess'&&c.row.id==='s_old')?.row.active).toBe(false);
  expect(plan.find(c=>c.table==='batches')?.row.deleted).toBe(true);
  expect(plan.at(-1)?.row.deleted).toBe(true);
  expect(plan.some(c=>c.table==='payments')).toBe(false);
 });
 it('moves a legacy module enrolment without rewriting attendance',()=>{
  const data=emptyData();data.courses=[{id:'course',active:true}];
  data.students=[{id:'s',active:true}];
  data.batches=[{id:'old',courseId:'course',active:true},{id:'new',courseId:'course',active:true}];
  data.enrollments=[{id:'s_old',studentId:'s',courseId:'course',batchId:'old',status:'active'}];
  data.attendance=[{id:'a',studentId:'s',batchId:'old',status:'Present'}];
  const plan=courseModuleRetirement(data,'batches',data.batches[0],'new');
  expect(plan.find(c=>c.table==='enrollments'&&c.row.id==='s_old')?.row.status).toBe('suspended');
  expect(plan.find(c=>c.table==='enrollments'&&c.row.id==='s_new')?.row.status).toBe('active');
  expect(plan.some(c=>c.table==='attendance')).toBe(false);
  expect(()=>courseModuleRetirement(data,'batches',data.batches[0])).toThrow('Choose an active module');
 });
 it('can reassign a module to a different course while preserving payment and attendance records',()=>{
  const data=emptyData();data.courses=[{id:'old-course',active:true},{id:'new-course',active:true}];
  data.students=[{id:'s',active:true}];
  data.batches=[{id:'old-module',courseId:'old-course',active:true},{id:'new-module',courseId:'new-course',active:true}];
  data.enrollments=[{id:'s_old-module',studentId:'s',courseId:'old-course',batchId:'old-module',status:'active'}];
  data.courseAccess=[{id:'s_old-course',studentId:'s',courseId:'old-course',active:true,allModules:true}];
  data.payments=[{id:'payment',studentId:'s',batchId:'old-module',month:'2026-11',amount:5000}];
  data.attendance=[{id:'attended',studentId:'s',batchId:'old-module',date:'2026-11-01',status:'Present'}];
  const plan=courseModuleRetirement(data,'batches',data.batches[0],'new-module');
  expect(plan.find(c=>c.table==='courseAccess'&&c.row.courseId==='new-course')?.row.active).toBe(true);
  expect(plan.find(c=>c.table==='courseAccess'&&c.row.courseId==='new-course')?.row.allModules).toBe(false);
  expect(plan.find(c=>c.table==='enrollments'&&c.row.batchId==='new-module')?.row.status).toBe('active');
  expect(plan.find(c=>c.table==='courseAccess'&&c.row.courseId==='old-course')?.row.active).toBe(false);
  expect(plan.some(c=>c.table==='payments'||c.table==='attendance')).toBe(false);
 });
});
