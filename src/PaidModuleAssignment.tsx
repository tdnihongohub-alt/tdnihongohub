import { activeCourses,activeModules } from './active-teaching';
import { useState } from 'react';
import { canOpenModule, paidModule } from './course-enrollment';
import { key, lkr, monthNow, today } from './domain';
import type { Row } from './domain';
import { useApp } from './store';

export function PaidModuleAssignment({student}:{student:Row}){
 const {data,enroll,notify}=useApp();
 const [courseId,setCourseId]=useState('');
 const [moduleId,setModuleId]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const paid=activeModules(data).filter(b=>paidModule(data,b));
 const candidates=paid.filter(b=>!canOpenModule(data,student.id,b));
 const courses=activeCourses(data).filter(c=>candidates.some(b=>b.courseId===c.id));
 const memberships=paid.filter(b=>canOpenModule(data,student.id,b));
 async function assign(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setError('');
  const module=candidates.find(b=>b.id===moduleId&&b.courseId===courseId);
  if(!module){setError('Choose a paid module in the selected course.');return;}
  setBusy(true);
  try{
   const previous=data.enrollments.find(e=>e.studentId===student.id&&e.batchId===module.id);
   await enroll({...previous,id:key(student.id,module.id),studentId:student.id,batchId:module.id,courseId:module.courseId,status:'active',joinedOn:previous?.joinedOn||today(),billingStartMonth:previous?.billingStartMonth||monthNow()});
   setModuleId('');notify(`${module.name} assigned. You can enrol this student in another paid module.`);
  }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }
 return <section className="section-gap module-enrolment">
  <h3>Module enrolment</h3>
  <p className="muted">Courses are free to follow. Assign each paid module here. A student can hold several paid module memberships, including Theory and Paper together.</p>
  {memberships.length>0&&<div className="module-membership-list"><strong>Paid modules with access ({memberships.length})</strong>{memberships.map(b=><div className="list-row compact" key={b.id}><span>{b.name}<small>{data.courses.find(c=>c.id===b.courseId)?.title}{Number(b.monthlyFee)>0?` · ${lkr(b.monthlyFee)} / month`:''}</small></span><span>Active</span></div>)}</div>}
  {candidates.length>0?<form onSubmit={e=>void assign(e)}><div className="form-grid"><label className="form-field"><span>Course *</span><select aria-label="Course for paid module" required value={courseId} onChange={e=>{setCourseId(e.target.value);setModuleId('');}}><option value="">Choose a course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label className="form-field"><span>Paid module *</span><select aria-label="Paid module" required disabled={!courseId} value={moduleId} onChange={e=>setModuleId(e.target.value)}><option value="">Choose a paid module</option>{candidates.filter(b=>b.courseId===courseId).map(b=><option key={b.id} value={b.id}>{b.name}{Number(b.monthlyFee)>0?` · ${lkr(b.monthlyFee)} / month`:''}</option>)}</select></label></div>{error&&<p className="error" role="alert">{error}</p>}<button className="button primary section-gap" disabled={busy||!moduleId}>{busy?'Assigning…':'Assign paid module'}</button></form>:<p className="muted">No unassigned paid modules are available for this student.</p>}
 </section>;
}
