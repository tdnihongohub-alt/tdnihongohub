import { useState } from 'react';
import { useApp } from './store';

export function StudentBackgroundDetails({studentId}:{studentId:string}){
 const {data,save,notify}=useApp();
 const student=data.students.find(row=>row.id===studentId);
 const linked=data.users.find(row=>row.id===data.studentLinks.find(link=>link.studentId===studentId)?.id);
 const [candidateType,setCandidateType]=useState(student?.candidateType||linked?.candidateType||'school');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 if(!student)return null;
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setError('');setBusy(true);
  const fields=new FormData(event.currentTarget);
  try{
   const current=data.students.find(row=>row.id===studentId);
   if(!current)throw Error('Student record could not be found.');
   await save('students',{...current,city:String(fields.get('city')||'').trim(),candidateType,school:candidateType==='school'?String(fields.get('school')||'').trim():''});
   notify('Student background details saved.');
  }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }
 return <section className="student-background-details guardian-details section-gap" aria-label="Student background details">
  <h3>Student background</h3><p className="muted">Keep hometown and school or private candidate details in this student’s record.</p>
  <form onSubmit={event=>void submit(event)}><div className="form-grid">
   <label className="form-field"><span>Hometown / city</span><input name="city" maxLength={120} autoComplete="address-level2" defaultValue={student.city||linked?.city||''}/></label>
   <label className="form-field"><span>Candidate type</span><select value={candidateType} onChange={event=>setCandidateType(event.target.value)}><option value="school">School student</option><option value="private">Private candidate</option></select></label>
   {candidateType==='school'&&<label className="form-field"><span>School name</span><input name="school" maxLength={200} defaultValue={student.school||linked?.school||''}/></label>}
  </div>{error&&<p className="error" role="alert">{error}</p>}<button className="button small section-gap" disabled={busy}>{busy?'Saving…':'Save student background'}</button></form>
 </section>;
}
