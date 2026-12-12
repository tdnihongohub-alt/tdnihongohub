import React from 'react';
import { describe,expect,it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { paymentRecordVisibility } from '../src/payment-record-visibility';
import { overdueStudentFees } from '../src/payment-reminder';
import { StudentAccessAlerts } from '../src/StudentAccessAlerts';
import { Payments } from '../src/Administration';

function records(){
 const data=emptyData();
 data.students=[{id:'current',fullName:'Current learner',active:true},{id:'old',fullName:'Deleted learner',active:false,deleted:true}];
 data.batches=[{id:'module',name:'Theory'}];
 data.feeMonths=[
  {id:'current-dec',studentId:'current',batchId:'module',month:'2026-12',dueDate:'2026-12-10',amount:5000},
  {id:'old-dec',studentId:'old',batchId:'module',month:'2026-12',dueDate:'2026-12-10',amount:7000},
 ];
 data.payments=[
  {id:'current-paid',studentId:'current',batchId:'module',month:'2026-12',paidOn:'2026-12-12',amount:1000,status:'confirmed'},
  {id:'old-paid',studentId:'old',batchId:'module',month:'2026-12',paidOn:'2026-12-12',amount:2000,status:'confirmed'},
 ];
 data.paymentClaims=[{id:'old-claim',studentId:'old',batchId:'module',month:'2026-12',status:'awaiting_review'}];
 return data;
}

describe('active payment records and two-week reminders',()=>{
 it('excludes deleted students from active totals and retains their archived history',()=>{
  const data=records(),active=paymentRecordVisibility(data),all=paymentRecordVisibility(data,true);
  expect(active.fees.map(fee=>fee.id)).toEqual(['current-dec']);
  expect(active.payments.map(payment=>payment.id)).toEqual(['current-paid']);
  expect(active.claims).toEqual([]);
  expect(active.archivedCount).toBe(3);
  expect(all.fees).toHaveLength(2);
  expect(all.payments).toHaveLength(2);
 });
 it('shows only current learners in the teacher payment folder by default',()=>{
  const data=records();
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,notify:()=>{}} as any}><MemoryRouter><Payments/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Current learner');
  expect(html).not.toContain('Deleted learner');
  expect(html).toContain('Show archived student records');
  expect(html).not.toContain('Add opening fee');
 });
 it('waits until the first two weeks have passed and uses only the unpaid balance',()=>{
  const data=records();
  const on=(date:string)=>Date.parse(`${date}T12:00:00+05:30`);
  expect(overdueStudentFees(data,'current',on('2026-12-14'))).toEqual([]);
  expect(overdueStudentFees(data,'current',on('2026-12-15')).map(item=>item.remaining)).toEqual([4000]);
  expect(overdueStudentFees(data,'old',on('2026-12-15'))).toEqual([]);
  data.feeMonths[0].dueDate='2026-12-20';
  expect(overdueStudentFees(data,'current',on('2026-12-15'))).toEqual([]);
 });
 it('tells an overdue student to contact the teacher',()=>{
  const data=records();data.feeMonths[0].month='2026-11';data.feeMonths[0].dueDate='2026-11-10';data.payments[0].month='2026-11';
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,studentId:'current'} as any}><MemoryRouter><StudentAccessAlerts/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('LKR 4,000');
  expect(html).toContain('The first two weeks have passed');
  expect(html).toContain('Contact teacher');
 });
});
