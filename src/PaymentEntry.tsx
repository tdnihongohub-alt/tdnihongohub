import { SearchableNativeSelect } from './SearchableSelect';
import { useState } from 'react';
import { useApp } from './store';
import { Modal } from './ModalWindow';
import { feeBalance,lkr,monthNow,today,uid } from './domain';
import { paymentModules } from './payment-modules';
import { multiModulePaymentChanges } from './multi-module-payments';
import './payment-entry.css';

export function PaymentEntry({onClose}:{onClose:()=>void}){
 const {data,batch,notify}=useApp();
 const [studentId,setStudentId]=useState(''),[month,setMonth]=useState(monthNow()),[paidOn,setPaidOn]=useState(today());
 const [method,setMethod]=useState('Cash'),[reference,setReference]=useState('');
 const [amounts,setAmounts]=useState<Record<string,string>>({});
 const [groupId]=useState(()=>uid('PAY-'));
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const modules=paymentModules(data,studentId);
 const selected=modules.filter(m=>Object.hasOwn(amounts,m.id));
 const total=selected.reduce((sum,m)=>sum+(Number(amounts[m.id])||0),0);
 const feeFor=(id:string)=>data.feeMonths.find(f=>f.studentId===studentId&&f.batchId===id&&f.month===month);
 async function submit(event:React.FormEvent){
  event.preventDefault();setError('');setBusy(true);
  try{
   const changes=multiModulePaymentChanges(data,{studentId,month,paidOn,method,reference},selected.map(m=>({batchId:m.id,amount:Number(amounts[m.id])})),groupId);
   await batch(changes);notify(`Payment recorded · ${lkr(total)} across ${selected.length} paid module${selected.length===1?'':'s'}.`);onClose();
  }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }
 return <Modal title="Add payment" onClose={onClose}><form onSubmit={event=>void submit(event)}>
  <fieldset className="payment-entry-fields" disabled={busy}><div className="form-body">
   <div className="form-grid">
    <label className="form-field"><span>Student *</span><SearchableNativeSelect label="Student" required value={studentId} onChange={e=>{setStudentId(e.target.value);setAmounts({});setError('');}}><option value="">Choose a student</option>{data.students.filter(s=>s.active!==false&&!s.deleted).sort((a,b)=>String(a.fullName).localeCompare(String(b.fullName))).map(s=><option key={s.id} value={s.id}>{s.fullName}</option>)}</SearchableNativeSelect></label>
    <label className="form-field"><span>Billing month *</span><input required type="month" value={month} onChange={e=>{setMonth(e.target.value);setAmounts({});setError('');}}/></label>
   </div>
   <section className="payment-allocation-section" aria-label="Enrolled paid modules"><h3>Enrolled paid modules</h3><p className="muted">Select one or more modules and enter how much of this payment belongs to each.</p>
    {modules.length?<div className="table-wrap"><table className="payment-allocation-table"><thead><tr><th scope="col">Select / module</th><th scope="col">Still unpaid this month</th><th scope="col">Amount received (LKR)</th></tr></thead><tbody>{modules.map(module=>{
     const fee=feeFor(module.id),pending=fee?feeBalance(fee,data.payments).pending:0,checked=Object.hasOwn(amounts,module.id);
     return <tr key={module.id}><td><label className="payment-module-check"><input type="checkbox" aria-label={`Include ${module.name}`} checked={checked} disabled={!fee} onChange={event=>setAmounts(previous=>{const next={...previous};if(event.target.checked)next[module.id]=pending>0?String(pending):'';else delete next[module.id];return next;})}/><span><strong>{module.name}</strong><small>{data.courses.find(c=>c.id===module.courseId)?.title}{data.enrollments.some(e=>e.studentId===studentId&&e.batchId===module.id&&e.autoPaymentSuspended)?' · Payment hold':''}</small></span></label></td><td>{fee?lkr(pending):<span className="muted">Prepare this month’s fee first</span>}</td><td><input aria-label={`Amount for ${module.name}`} type="number" min="0.01" step="0.01" required={checked} disabled={!checked} value={amounts[module.id]??''} onChange={event=>setAmounts(previous=>({...previous,[module.id]:event.target.value}))} placeholder="0.00"/></td></tr>;
    })}</tbody></table></div>:<p className="form-note">{studentId?'This student has no enrolled paid modules.':'Choose a student to see their enrolled paid modules.'}</p>}
    <div className="payment-entry-total"><span>{selected.length} module{selected.length===1?'':'s'} selected</span><strong>Total received: {lkr(total)}</strong></div>
   </section>
   <div className="form-grid">
    <label className="form-field"><span>Payment date *</span><input required type="date" value={paidOn} onChange={e=>setPaidOn(e.target.value)}/></label>
    <label className="form-field"><span>Method *</span><select required value={method} onChange={e=>setMethod(e.target.value)}>{['Cash','Bank Transfer','Other'].map(m=><option key={m}>{m}</option>)}</select></label>
    <label className="form-field wide"><span>Reference / note</span><input value={reference} onChange={e=>setReference(e.target.value)}/></label>
   </div>
   {error&&<div className="error" role="alert">{error}</div>}
  </div></fieldset>
  <div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||!selected.length}>{busy?'Saving…':`Record payment${selected.length>1?'s':''}`}</button></div>
 </form></Modal>;
}
