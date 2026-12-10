import { describe,expect,it } from 'vitest';
import { canOpenModule } from '../src/course-enrollment';
import { emptyData,key } from '../src/domain';
import { removePaidMembershipChanges } from '../src/module-membership';

function fixture(){
 const data=emptyData();
 data.students=[{id:'s',fullName:'Learner',active:true}];
 data.courses=[{id:'al',title:'AL Squad',access:'free',active:true,published:true}];
 data.batches=[{id:'free',courseId:'al',name:'Culture',access:'free',active:true},{id:'theory',courseId:'al',name:'Theory',access:'paid',monthlyFee:5000,active:true},{id:'paper',courseId:'al',name:'Paper',access:'paid',monthlyFee:5000,active:true}];
 data.courseAccess=[{id:key('s','al'),studentId:'s',courseId:'al',active:true,membership:true,allModules:false}];
 data.enrollments=[{id:key('s','theory'),studentId:'s',courseId:'al',batchId:'theory',status:'active',joinedOn:'2026-11-01'},{id:key('s','paper'),studentId:'s',courseId:'al',batchId:'paper',status:'active',joinedOn:'2026-11-01'}];
 data.attendance=[{id:'attended',studentId:'s',batchId:'theory',date:'2026-11-10',status:'Present'}];
 data.payments=[{id:'paid',studentId:'s',batchId:'theory',amount:5000}];
 return data;
}
function apply(data:ReturnType<typeof fixture>,changes:ReturnType<typeof removePaidMembershipChanges>){
 const next=structuredClone(data);
 for(const {table,row} of changes)next[table]=[...next[table].filter(old=>old.id!==row.id),row];
 return next;
}

describe('remove one paid module membership',()=>{
 it('closes one explicit membership while preserving the other module and history',()=>{
  const data=fixture();const before=structuredClone(data);
  const changes=removePaidMembershipChanges(data,'s','theory');
  expect(data).toEqual(before);
  expect(changes.map(change=>change.table)).toEqual(['enrollments','courseAccess']);
  const next=apply(data,changes);
  expect(canOpenModule(next,'s',next.batches[1])).toBe(false);
  expect(canOpenModule(next,'s',next.batches[2])).toBe(true);
  expect(next.enrollments.find(row=>row.batchId==='theory')).toMatchObject({status:'suspended',suspensionReason:'teacher',joinedOn:'2026-11-01'});
  expect(next.attendance).toEqual(data.attendance);
  expect(next.payments).toEqual(data.payments);
 });
 it('converts an older whole-course grant so just one paid module can be removed',()=>{
  const data=fixture();data.enrollments=[];data.courseAccess[0]={...data.courseAccess[0],allModules:true};
  const next=apply(data,removePaidMembershipChanges(data,'s','theory'));
  expect(next.courseAccess[0]).toMatchObject({allModules:false,active:true,membership:true});
  expect(canOpenModule(next,'s',next.batches[1])).toBe(false);
  expect(canOpenModule(next,'s',next.batches[2])).toBe(true);
  expect(canOpenModule(next,'s',next.batches[0])).toBe(true);
  expect(next.enrollments.find(row=>row.batchId==='paper')?.status).toBe('active');
 });
 it('never removes a free module or a module the student cannot access',()=>{
  const data=fixture();
  expect(()=>removePaidMembershipChanges(data,'s','free')).toThrow();
  expect(()=>removePaidMembershipChanges(data,'other','theory')).toThrow();
 });
});
