import { SearchableNativeSelect } from './SearchableSelect';
import { activeCourses,activeModules } from './active-teaching';
import { useState } from 'react';
import { canOpenModule, paidModule } from './course-enrollment';
import { removePaidMembershipChanges } from './module-membership';
import { key, lkr, monthNow, today } from './domain';
import type { Row } from './domain';
import { useApp } from './store';

export function PaidModuleAssignment({student}:{student:Row}){
 const {data,enroll,batch,notify}=useApp();
 const [courseId,setCourseId]=useState('');
 const [moduleId,setModuleId]=useState('');
 const [busy,setBusy]=useState(false);
 const [removingId,setRemovingId]=useState('');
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
 async function removeMembership(module:Row){
  if(!confirm(`Remove ${module.name} from ${student.fullName}? This closes only this paid module. Existing attendance, payments, fees and submitted work stay in the student record.`))return;
  setError('');setRemovingId(module.id);
  try{await batch(removePaidMembershipChanges(data,student.id,module.id));notify(`${module.name} membership removed. Other module access and history were kept.`);}
  catch(cause){setError((cause as Error).message);}
  finally{setRemovingId('');}
 }
 return <section className="section-gap module-enrolment">
  <h3>Module enrolment</h3>
  <p className="muted">Courses are free to follow. Assign each paid module here. A student can hold several paid module memberships, including Theory and Paper together.</p>
  {memberships.length>0&&<div className="module-membership-list"><strong>Paid modules with access ({memberships.length})</strong>{memberships.map(b=><div className="module-membership-item" key={b.id}><div className="module-membership-heading"><strong>{b.name}</strong><span className="module-membership-status">Active</span></div><small>{data.courses.find(c=>c.id===b.courseId)?.title}{Number(b.monthlyFee)>0?` · ${lkr(b.monthlyFee)} / month`:''}</small><button type="button" className="button small module-membership-remove" aria-label={`Remove ${b.name} membership`} disabled={!!removingId||busy} onClick={()=>void removeMembership(b)}>{removingId===b.id?'Removing…':'Remove this module'}</button></div>)}</div>}
  {error&&<p className="error" role="alert">{error}</p>}
  {candidates.length>0?<form onSubmit={e=>void assign(e)}><div className="form-grid"><label className="form-field"><span>Course *</span><SearchableNativeSelect label="Course" aria-label="Course for paid module" required value={courseId} onChange={e=>{setCourseId(e.target.value);setModuleId('');}}><option value="">Choose a course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</SearchableNativeSelect></label><label className="form-field"><span>Paid module *</span><SearchableNativeSelect label="Paid module" aria-label="Paid module" required disabled={!courseId} value={moduleId} onChange={e=>setModuleId(e.target.value)}><option value="">Choose a paid module</option>{candidates.filter(b=>b.courseId===courseId).map(b=><option key={b.id} value={b.id}>{b.name}{Number(b.monthlyFee)>0?` · ${lkr(b.monthlyFee)} / month`:''}</option>)}</SearchableNativeSelect></label></div><button className="button primary section-gap" disabled={busy||!!removingId||!moduleId}>{busy?'Assigning…':'Assign paid module'}</button></form>:<p className="muted">No unassigned paid modules are available for this student.</p>}
 </section>;
}
