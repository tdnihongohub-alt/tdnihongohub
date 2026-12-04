import { useState } from 'react';
import { courseModuleRetirement,retirementStudentIds } from './course-module-retirement';
import type { Row } from './domain';
import { useApp } from './store';
import { Modal } from './ui';

export function RetireCourseModule({table,source,onClose}:{table:'courses'|'batches';source:Row;onClose:()=>void}){
 const {data,batch,notify}=useApp();
 const [destinationCourseId,setDestinationCourseId]=useState('');
 const [destinationId,setDestinationId]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const count=retirementStudentIds(data,table,source).length;
 const activeCourses=data.courses.filter(c=>c.active&&!c.deleted);
 const modules=data.batches.filter(b=>b.id!==source.id&&b.active&&!b.deleted&&activeCourses.some(c=>c.id===b.courseId));
 const options=table==='courses'?activeCourses.filter(c=>c.id!==source.id):modules.filter(b=>b.courseId===destinationCourseId);
 const hasDestination=table==='courses'?options.length>0:modules.length>0;
 return <Modal title={`Remove ${table==='courses'?'course':'module'}`} onClose={onClose}><form onSubmit={async event=>{
  event.preventDefault();setError('');setBusy(true);
  try{
   if(count>0&&!options.some(option=>option.id===destinationId))throw Error('Choose an active destination in the selected course.');
   const plan=courseModuleRetirement(data,table,source,destinationId);
   // Move access first; retire the visible catalogue record only after every access write succeeds.
   for(let i=0;i<plan.length;i+=75)await batch(plan.slice(i,i+75));
   notify(`${table==='courses'?'Course':'Module'} removed from active lists. ${count} student${count===1?'':'s'} reassigned.`);
   onClose();
  }catch(e){setError((e as Error).message+' If any students were moved, reopen this action and try again.');}finally{setBusy(false);}
 }}><div className="form-body"><p className="form-note">{count?`${count} student${count===1?' is':'s are'} currently connected. Choose where their access should go.`:'No active students need reassignment.'} Past attendance, payments, feedback and lessons will stay in the teacher records.</p>
  {count>0&&table==='batches'&&<label className="form-field">Destination course *<select required value={destinationCourseId} onChange={e=>{setDestinationCourseId(e.target.value);setDestinationId('');}}><option value="">Choose a course</option>{activeCourses.filter(c=>modules.some(module=>module.courseId===c.id)).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>}
  {count>0&&<label className="form-field">New {table==='courses'?'course':'module'} *<select required disabled={table==='batches'&&!destinationCourseId} value={destinationId} onChange={e=>setDestinationId(e.target.value)}><option value="">{table==='batches'&&!destinationCourseId?'Choose a course first':'Choose a destination'}</option>{options.map(o=><option key={o.id} value={o.id}>{table==='courses'?o.title:o.name}</option>)}</select></label>}
  {!count&&<p className="muted">This removes it from course and module lists. Historical records remain available.</p>}
  {count>0&&!hasDestination&&<p className="error">Create or activate another {table==='courses'?'course':'module'} first.</p>}
  {error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||(count>0&&(!hasDestination||!destinationId))}>{busy?'Reassigning…':'Reassign & remove'}</button></div></form></Modal>;
}
