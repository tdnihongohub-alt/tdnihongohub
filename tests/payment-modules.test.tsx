import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { fieldsFor,Form } from '../src/ui';
import { changeFormField } from '../src/teaching-selection';
import { paymentModules } from '../src/payment-modules';
import { paymentCorrectionChanges } from '../src/payment-corrections';

function fixture(){
 const data=emptyData();
 data.students=[{id:'s',fullName:'Student',active:true},{id:'other',fullName:'Other',active:true}];
 data.courses=[{id:'al',title:'AL Squad',active:true},{id:'old',title:'Retired',active:false}];
 data.batches=[{id:'paper',name:'Paper',courseId:'al',access:'paid',active:true},{id:'theory',name:'Theory',courseId:'al',monthlyFee:5000,active:true},{id:'free',name:'Free Kanji',courseId:'al',access:'free',active:true},{id:'unassigned',name:'Unassigned',courseId:'al',access:'paid',active:true},{id:'paused',name:'Removed membership',courseId:'al',access:'paid',active:true},{id:'retired',name:'Retired module',courseId:'old',access:'paid',active:true}];
 data.enrollments=[{id:'paper',studentId:'s',batchId:'paper',status:'active'},{id:'theory',studentId:'s',batchId:'theory',status:'suspended',autoPaymentSuspended:true},{id:'free',studentId:'s',batchId:'free',status:'active'},{id:'other',studentId:'other',batchId:'unassigned',status:'active'},{id:'paused',studentId:'s',batchId:'paused',status:'suspended',suspensionReason:'teacher'},{id:'retired',studentId:'s',batchId:'retired',status:'active'}];
 data.feeMonths=[{id:'fee',studentId:'s',batchId:'paper',month:'2026-12',amount:5000}];
 return data;
}
const payment={id:'p',studentId:'s',batchId:'paper',month:'2026-12',amount:1000,paidOn:'2026-12-16',method:'Cash',reference:''};

describe('payment module selection',()=>{
 it('lists only the selected student’s paid enrolments, including automatic payment holds',()=>{
  const data=fixture(),before=structuredClone(data);
  expect(paymentModules(data,'s').map(b=>b.id)).toEqual(['paper','theory']);
  expect(paymentModules(data,'other').map(b=>b.id)).toEqual(['unassigned']);
  expect(paymentModules(data,'')).toEqual([]);expect(data).toEqual(before);
  data.students[0].deleted=true;expect(paymentModules(data,'s')).toEqual([]);
 });
 it('renders a disabled placeholder before a student is chosen and clears the module when switching students',()=>{
  const fields=fieldsFor('payments',fixture());
  const empty=renderToStaticMarkup(<Form fields={fields} onSave={async()=>{}} onCancel={()=>{}}/>);
  expect(empty).toContain('Choose a student first');expect(empty).toContain('<select required="" disabled=""');expect(empty).not.toContain('>Paper');
  const values={...payment,amount:1000};
  const changed=changeFormField(fields,values,'studentId','other');expect(changed).toEqual({...values,studentId:'other',batchId:''});
  const options=fields.find(f=>f.name==='batchId')!.choices!({studentId:'s'});
  expect(options.map(o=>o.value)).toEqual(['','paper','theory']);expect(options[1].label).toContain('AL Squad');
  expect(options[2].label).toContain('payment hold');
 });
 it('preserves only the original historical allocation while editing an existing payment',()=>{
  const data=fixture();data.enrollments=[];
  const field=fieldsFor('payments',data,payment).find(f=>f.name==='batchId')!;
  expect(field.choices!({studentId:'s'})).toEqual([{value:'',label:'Choose an enrolled paid module'},{value:'paper',label:'Paper (existing payment record)'}]);
  expect(field.choices!({studentId:'other'})).toHaveLength(1);
  expect(paymentCorrectionChanges(data,payment,payment)[0].row.batchId).toBe('paper');
 });
 it('rejects free, unrelated or removed modules at save time even if a stale form submits them',()=>{
  const data=fixture();
  expect(paymentCorrectionChanges(data,payment)[0].row.batchId).toBe('paper');
  for(const batchId of ['free','unassigned','paused','retired'])expect(()=>paymentCorrectionChanges(data,{...payment,batchId})).toThrow('enrolled paid modules');
  expect(()=>paymentCorrectionChanges(data,{...payment,studentId:'other'},payment)).toThrow('enrolled paid modules');
 });
});
