import { useState } from 'react';
import type { Row } from './domain';
import { batchName,courseName,csv,today } from './domain';
import { paidModule } from './course-enrollment';
import { bandName,studentModulePerformance } from './module-performance';
import { PerformanceBadge } from './ModulePerformance';
import { useApp } from './store';

/** Teacher-only, separate per-module performance view derived from learning records. */
export function StudentPerformanceRecord({student}:{student:Row}){
 const {data,identity}=useApp();const [all,setAll]=useState(false);
 if(!identity?.teacher)return null;
 const records=studentModulePerformance(data,student.id).sort((a,b)=>Number(paidModule(data,data.batches.find(m=>m.id===b.moduleId)!))-Number(paidModule(data,data.batches.find(m=>m.id===a.moduleId)!))||courseName(data,a.courseId).localeCompare(courseName(data,b.courseId)));
 const shown=all?records:records.slice(0,8);
 function exportPerformance(){
  const rows=records.map(record=>({studentId:record.studentId,studentName:student.fullName,course:courseName(data,record.courseId),module:batchName(data,record.moduleId),moduleId:record.moduleId,badge:record.band,percent:record.percent,...Object.fromEntries(record.sections.map(part=>[part.key+'Percent',part.percent]))}));
  const url=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`performance-${student.id}-${today()}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <section className="student-performance-record" aria-label={`${student.fullName} module performance`}><div className="student-performance-heading"><div><h3>Module performance</h3><p className="muted">Separate learning record · paid classes first · updates from attendance, lesson ticks, submissions and quiz marks.</p></div><button type="button" className="button small" disabled={!records.length} onClick={exportPerformance}>Export</button></div>{shown.length?<div className="performance-roster">{shown.map(record=>{const module=data.batches.find(m=>m.id===record.moduleId)!;return <details className="performance-roster-item" key={record.moduleId}><summary className="performance-roster-row"><div><strong>{batchName(data,record.moduleId)}</strong><small>{courseName(data,record.courseId)} · {paidModule(data,module)?'Paid module':'Free module'} · {record.percent}%</small><progress aria-label={`${module.name} performance`} value={record.percent} max={100}/></div><PerformanceBadge band={record.band} compact/></summary><div className="performance-roster-breakdown">{record.sections.map(part=><p key={part.key}><span>{part.label}</span><strong>{part.percent}%</strong><small>{part.detail}</small></p>)}<small>{bandName[record.band]} · {record.nextBand?`${record.pointsToNext} points to ${record.nextBand}`:'A badge earned'}</small></div></details>})}</div>:<p className="muted">No published learning activity is available for this student yet.</p>}{records.length>8&&<button type="button" className="text-link" onClick={()=>setAll(value=>!value)}>{all?'Show fewer':`Show all ${records.length} modules`}</button>}</section>;
}
