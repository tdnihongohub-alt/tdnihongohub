import { useState } from 'react';
import { monthNow,percent,readable } from './domain';
import type { Row } from './domain';
import './attendance-table.css';

type Marks=Record<string,string>;
export function AttendanceMarkTable({students,records,date,marks,reasons,onMark,onReason}:{students:Row[];records:Row[];date:string;marks:Marks;reasons:Marks;onMark:(id:string,value:string)=>void;onReason:(id:string,value:string)=>void}){
 return <div className="table-wrap"><table className="attendance-mark-table"><caption className="sr-only">Attendance for {readable(date)}</caption><thead><tr><th scope="col">Student</th><th scope="col">Attendance</th><th scope="col">Reason for absence</th></tr></thead><tbody>{students.map(student=>{
  const previous=records.find(r=>r.studentId===student.id&&r.date===date),mark=marks[student.id]??previous?.status??'Present';
  return <tr key={student.id}><th scope="row"><strong>{student.fullName||student.id}</strong><small>{student.id}</small></th><td><div className="attendance-pick">{['Present','Absent','Late'].map(value=><button type="button" aria-label={`${student.fullName||student.id}: ${value}`} aria-pressed={mark===value} className={`${mark===value?'selected ':''}${value.toLowerCase()}`} key={value} onClick={()=>onMark(student.id,value)}>{value}</button>)}</div></td><td>{mark==='Absent'?<textarea aria-label={`Reason for absence: ${student.fullName||student.id}`} rows={2} maxLength={300} placeholder="Reason from student or guardian (optional)" value={reasons[student.id]??previous?.absenceReason??''} onChange={event=>onReason(student.id,event.target.value)}/>:<span className="muted">—</span>}</td></tr>;
 })}</tbody></table></div>;
}

export function AttendanceHistoryTable({students,records,initialMonth=monthNow(),onDate}:{students:Row[];records:Row[];initialMonth?:string;onDate?:(date:string)=>void}){
 const [month,setMonth]=useState(initialMonth);
 const filtered=records.filter(record=>String(record.date).startsWith(month));
 const dates=[...new Set(filtered.map(row=>row.date))].sort();
 const ids=[...new Set([...students.map(s=>s.id),...filtered.map(r=>r.studentId)])].sort((a,b)=>String(students.find(s=>s.id===a)?.fullName||a).localeCompare(String(students.find(s=>s.id===b)?.fullName||b)));
 return <section className="attendance-history-table" aria-label="Monthly attendance register"><div className="pad attendance-history-toolbar"><label>Month<input type="month" aria-label="Attendance register month" value={month} onChange={e=>setMonth(e.target.value)}/></label><span className="muted">P = Present · L = Late · A = Absent · — = Not marked</span></div>
  {dates.length?<div className="table-wrap"><table className="attendance-month-table"><caption className="sr-only">Monthly attendance · {readable(month)}</caption><thead><tr><th scope="col">Student</th>{dates.map(date=><th scope="col" key={date}>{onDate?<button type="button" className="text-link" title={`Edit attendance for ${readable(date)}`} onClick={()=>onDate(date)}>{readable(date)}</button>:readable(date)}</th>)}<th scope="col">Present / Late / Absent</th><th scope="col">Attendance %</th></tr></thead><tbody>{ids.map(id=>{
   const rows=filtered.filter(row=>row.studentId===id);
   return <tr key={id}><th scope="row"><strong>{students.find(s=>s.id===id)?.fullName||id}</strong></th>{dates.map(date=>{const record=rows.find(r=>r.date===date);return <td key={date}><span className={`attendance-cell ${record?.status?.toLowerCase()||'unmarked'}`} aria-label={record?.status||'Not marked'} title={record?.status==='Absent'&&record.absenceReason?record.absenceReason:record?.status||'Not marked'}>{record?({Present:'P',Late:'L',Absent:'A'} as Record<string,string>)[record.status]||record.status:'—'}</span>{record?.status==='Absent'&&record.absenceReason&&<small className="attendance-cell-reason">{record.absenceReason}</small>}</td>;})}<td>{['Present','Late','Absent'].map(status=>rows.filter(r=>r.status===status).length).join(' / ')}</td><td>{rows.length?`${percent(rows)}%`:'—'}</td></tr>;
  })}</tbody></table></div>:<p className="pad muted">No attendance has been recorded for {readable(month)} yet.</p>}
 </section>;
}
