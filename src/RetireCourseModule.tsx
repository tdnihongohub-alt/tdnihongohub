import { useState } from 'react';
import { courseModuleRetirement,retirementStudentIds } from './course-module-retirement';
import type { Row } from './domain';
import { useApp } from './store';
import { Modal } from './ui';

export function RetireCourseModule({table,source,onClose}:{table:'courses'|'batches';source:Row;onClose:()=>void}){
 const {data,batch,notify}=useApp();
 const [destinationId,setDestinationId]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const count=retirementStudentIds(data,table,source).length;
 const options=table==='courses'?data.courses.filter(c=>c.id!==source.id&&c.active&&!c.deleted):data.batches.filter(b=>b.id!==source.id&&b.active&&!b.deleted&&data.courses.some(c=>c.id===b.courseId&&c.active&&!c.deleted));
 return <Modal title={`Remove ${table==='courses'?'course':'module'}`} onClose={onClose}><form onSubmit={async event=>{
  event.preventDefault();setError('');setBusy(true);
  try{
   const plan=courseModuleRetirement(data,table,source,destinationId);
   // Move access first; retire the visible catalogue record only after every access write succeeds.
   for(let i=0;i<plan.length;i+=75)await batch(plan.slice(i,i+75));
   notify(`${table==='courses'?'Course':'Module'} removed from active lists. ${count} student${count===1?'':'s'} reassigned.`);
   onClose();
  }catch(e){setError((e as Error).message+' If any students were moved, reopen this action and try again.');}finally{setBusy(false);}
 }}><div className="form-body"><p className="form-note">{count?`${count} student${count===1?' is':'s are'} currently connected. Choose where their access should go.`:'No active students need reassignment.'} Past attendance, payments, feedback and lessons will stay in the teacher records.</p>
  {count>0&&<label className="form-field">New {table==='courses'?'course':'module'} *<select required value={destinationId} onChange={e=>setDestinationId(e.target.value)}><option value="">Choose a destination</option>{options.map(o=><option key={o.id} value={o.id}>{table==='courses'?o.title:`${o.name} · ${data.courses.find(c=>c.id===o.courseId)?.title||'Course'}`}</option>)}</select></label>}
  {!count&&<p className="muted">This removes it from course and module lists. Historical records remain available.</p>}
  {count>0&&!options.length&&<p className="error">Create or activate another {table==='courses'?'course':'module'} first.</p>}
  {error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||(count>0&&!options.length)}>{busy?'Reassigning…':'Reassign & remove'}</button></div></form></Modal>;
}
