import { describe,it,expect } from 'vitest';
import { emptyData,feeBalance } from '../src/domain';
import { multiModulePaymentChanges } from '../src/multi-module-payments';

function fixture(){
 const data=emptyData();data.students=[{id:'s',active:true}];data.courses=[{id:'al',active:true}];
 data.batches=['theory','paper','unassigned'].map(id=>({id,name:id,courseId:'al',access:'paid',active:true}));
 data.enrollments=['theory','paper'].map(id=>({id,studentId:'s',batchId:id,status:'active'}));
 data.feeMonths=['theory','paper'].map(id=>({id,studentId:'s',batchId:id,month:'2026-12',amount:5000}));return data;
}
const common={studentId:'s',month:'2026-12',paidOn:'2026-12-16',method:'Bank Transfer',reference:'Combined transfer'};
describe('combined module payments',()=>{
 it('allocates one received payment across separate module balances without counting the total twice',()=>{
  const data=fixture(),before=structuredClone(data);
  const changes=multiModulePaymentChanges(data,common,[{batchId:'theory',amount:4500},{batchId:'paper',amount:3500}],'group');
  const payments=changes.filter(c=>c.table==='payments').map(c=>c.row);
  expect(payments.reduce((sum,p)=>sum+p.amount,0)).toBe(8000);
  expect(payments.map(p=>p.id)).toEqual(['group_theory','group_paper']);
  expect(payments.every(p=>p.paymentGroupId==='group'&&p.reference===common.reference&&p.status==='confirmed')).toBe(true);
  expect(feeBalance(data.feeMonths[0],payments).pending).toBe(500);expect(feeBalance(data.feeMonths[1],payments).pending).toBe(1500);
  expect(changes.filter(c=>c.table==='audit')).toHaveLength(2);expect(data).toEqual(before);
 });
 it('rejects the whole operation for invalid amounts, unrelated modules, or missing fees',()=>{
  const data=fixture(),before=structuredClone(data);
  for(const allocation of [{batchId:'paper',amount:0},{batchId:'paper',amount:-2},{batchId:'paper',amount:NaN},{batchId:'unassigned',amount:1000}])expect(()=>multiModulePaymentChanges(data,common,[{batchId:'theory',amount:4000},allocation],'group')).toThrow();
  expect(data).toEqual(before);data.feeMonths.pop();
  expect(()=>multiModulePaymentChanges(data,common,[{batchId:'theory',amount:4000},{batchId:'paper',amount:4000}],'group')).toThrow('monthly fee first');
 });
 it('rejects empty and duplicate allocations and repeat saves of an already recorded payment group',()=>{
  const data=fixture();expect(()=>multiModulePaymentChanges(data,common,[],'group')).toThrow('at least one');
  expect(()=>multiModulePaymentChanges(data,common,[{batchId:'paper',amount:1000},{batchId:'paper',amount:2000}],'group')).toThrow('only once');
  data.payments=[{id:'existing',paymentGroupId:'group'}];expect(()=>multiModulePaymentChanges(data,common,[{batchId:'paper',amount:1000}],'group')).toThrow('already been recorded');
 });
});
