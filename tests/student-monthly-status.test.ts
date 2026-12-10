import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { studentMonthlyStatus } from '../src/student-monthly-status';

describe('student monthly status',()=>{
 it('combines only the selected student and month, with confirmed payments',()=>{
  const data=emptyData();
  data.attendance=[{id:'a',studentId:'s',batchId:'theory',date:'2026-12-03',status:'Present'},{id:'b',studentId:'s',batchId:'theory',date:'2026-12-10',status:'Absent'},{id:'other',studentId:'other',batchId:'theory',date:'2026-12-10',status:'Present'}];
  data.feeMonths=[{id:'fee',studentId:'s',batchId:'theory',month:'2026-12',amount:5000},{id:'other-fee',studentId:'other',batchId:'theory',month:'2026-12',amount:5000}];
  data.payments=[{id:'paid',studentId:'s',batchId:'theory',month:'2026-12',amount:2000,status:'confirmed'},{id:'void',studentId:'s',batchId:'theory',month:'2026-12',amount:3000,status:'void'}];
  expect(studentMonthlyStatus(data,'s','2026-12')).toMatchObject([{batchId:'theory',present:1,absent:1,classes:2,total:5000,paid:2000,remaining:3000}]);
  expect(studentMonthlyStatus(data,'s','2027-01')).toEqual([]);
 });
 it('shows assigned paid modules before monthly attendance and fees are recorded',()=>{
  const data=emptyData();
  data.students=[{id:'s',active:true}];
  data.courses=[{id:'al',title:'A/L',active:true}];
  data.batches=[{id:'theory',courseId:'al',name:'Theory',active:true,monthlyFee:5000}];
  data.enrollments=[{id:'membership',studentId:'s',courseId:'al',batchId:'theory',status:'active'}];
  expect(studentMonthlyStatus(data,'s','2026-12')).toMatchObject([{batchId:'theory',classes:0,feeCount:0,remaining:0}]);
 });
});
