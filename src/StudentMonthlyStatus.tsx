import { useState } from 'react';
import { Link } from 'react-router-dom';
import { studentMonthlyStatus } from './student-monthly-status';
import { useApp } from './store';
import { batchName,lkr,monthNow,readable } from './domain';
import './student-monthly-status.css';

export function StudentMonthlyStatus({compact=false}:{compact?:boolean}){
 const {data,studentId}=useApp();
 const [month,setMonth]=useState(monthNow());
 if(!studentId)return null;
 const rows=studentMonthlyStatus(data,studentId,month);
 return <section className="student-monthly-status" aria-label="Monthly attendance and payment status">
  <div className="student-monthly-heading"><div><small>YOUR MONTH AT A GLANCE</small><h2>Attendance & payments</h2><p>Only recorded classes and confirmed payments count here.</p></div><label>Month<input aria-label="Choose status month" type="month" value={month} onChange={event=>setMonth(event.target.value)}/></label></div>
  {rows.length?<div className="student-monthly-grid">{rows.map(row=><article key={row.batchId} className="student-monthly-card"><h3>{batchName(data,row.batchId)}</h3><div className="student-monthly-facts"><div><small>Attendance · {readable(month)}</small><strong>{row.classes?`${Math.round((row.present+row.late)/row.classes*100)}% · ${row.present+row.late} / ${row.classes}`:'No classes marked'}</strong><span>{row.present} present · {row.late} late · {row.absent} absent</span></div><div><small>Payment status</small><strong>{!row.feeCount?'No fee recorded':row.remaining===0?'Paid':row.paid>0?'Part paid':'Payment due'}</strong><span>{row.feeCount?`${lkr(row.paid)} confirmed of ${lkr(row.total)}`:'No monthly fee has been added'}{row.remaining>0?` · ${lkr(row.remaining)} remaining`:''}</span></div></div>{row.pendingClaims>0&&<p className="student-monthly-claim">{row.pendingClaims} payment claim{row.pendingClaims===1?'':'s'} awaiting teacher review</p>}</article>)}</div>:<p className="student-monthly-empty">No attendance or fee records have been added for {readable(month)} yet.</p>}
  {compact&&<Link className="text-link" to="/student/payments">View monthly details →</Link>}
 </section>;
}
