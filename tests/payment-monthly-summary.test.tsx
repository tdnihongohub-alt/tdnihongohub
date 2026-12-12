import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PaymentMonthOverview } from '../src/PaymentMonthOverview';
import { paymentMonthlySummary } from '../src/payment-monthly-summary';

const fees=[
 {id:'nov',studentId:'student',batchId:'module',month:'2026-11',amount:5000},
 {id:'dec',studentId:'student',batchId:'module',month:'2026-12',amount:8000},
];
const payments=[
 {id:'nov-paid',studentId:'student',batchId:'module',month:'2026-11',amount:3000,paidOn:'2026-11-20',status:'confirmed'},
 {id:'nov-late',studentId:'student',batchId:'module',month:'2026-11',amount:1000,paidOn:'2026-12-01',status:'confirmed'},
 {id:'dec-paid',studentId:'student',batchId:'module',month:'2026-12',amount:8000,paidOn:'2026-12-05',status:'confirmed'},
 {id:'void',studentId:'student',batchId:'module',month:'2026-12',amount:500,paidOn:'2026-12-05',status:'void'},
 {id:'historic',studentId:'student',batchId:'module',month:'2026-09',amount:500,paidOn:'2026-10-01',status:'confirmed'},
];

describe('month-by-month payment details',()=>{
 it('separates billing month from the calendar month when cash was received',()=>{
  expect(paymentMonthlySummary(fees,payments)).toEqual([
   {month:'2026-12',feeCount:1,billed:8000,paidTowardFees:8000,outstanding:0,receivedInMonth:9000},
   {month:'2026-11',feeCount:1,billed:5000,paidTowardFees:4000,outstanding:1000,receivedInMonth:3000},
   {month:'2026-10',feeCount:0,billed:0,paidTowardFees:0,outstanding:0,receivedInMonth:500},
  ]);
 });
 it('offers a readable monthly summary and a details action',()=>{
  const html=renderToStaticMarkup(<PaymentMonthOverview fees={fees} payments={payments} onSelect={()=>{}}/>);
  expect(html).toContain('Monthly fee balance');
  expect(html).toContain('Still due');
  expect(html).not.toContain('Received that month');
  expect(html).toContain('Dec 2026');
  expect((html.match(/View details/g)||[]).length).toBe(2);
 });
});
