import { useState } from 'react';
import { useApp } from './store';

export function GuardianDetails({studentId}:{studentId:string}){
 const {data,save,notify}=useApp();
 const student=data.students.find(row=>row.id===studentId);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 if(!student)return null;
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();
  const fields=new FormData(event.currentTarget);
  const guardianName=String(fields.get('guardianName')||'').trim();
  const guardianRelationship=String(fields.get('guardianRelationship')||'').trim();
  const guardianPhone=String(fields.get('guardianPhone')||'').trim();
  const guardianEmail=String(fields.get('guardianEmail')||'').trim();
  if(!guardianName&&(guardianRelationship||guardianPhone||guardianEmail)){setError('Enter the guardian’s name, or clear all guardian fields.');return;}
  setError('');setBusy(true);
  try{
   const current=data.students.find(row=>row.id===studentId);
   if(!current)throw Error('Student record could not be found.');
   await save('students',{...current,guardianName,guardianRelationship,guardianPhone,guardianEmail});
   notify('Guardian details saved.');
  }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }
 return <section className="guardian-details section-gap" aria-label="Guardian details">
  <h3>Guardian details</h3>
  <p className="muted">Add a parent or guardian contact for this student. Only the teacher and this student can see these details.</p>
  <form onSubmit={event=>void submit(event)}>
   <div className="form-grid">
    <label className="form-field"><span>Guardian name</span><input name="guardianName" autoComplete="name" maxLength={120} defaultValue={student.guardianName||''}/></label>
    <label className="form-field"><span>Relationship to student</span><input name="guardianRelationship" placeholder="Parent, guardian, aunt…" maxLength={80} defaultValue={student.guardianRelationship||''}/></label>
    <label className="form-field"><span>Phone / WhatsApp</span><input name="guardianPhone" type="tel" autoComplete="tel" maxLength={30} defaultValue={student.guardianPhone||''}/></label>
    <label className="form-field"><span>Email (optional)</span><input name="guardianEmail" type="email" autoComplete="email" maxLength={200} defaultValue={student.guardianEmail||''}/></label>
   </div>
   {error&&<p className="error" role="alert">{error}</p>}
   <button className="button small section-gap" disabled={busy}>{busy?'Saving…':'Save guardian details'}</button>
  </form>
 </section>;
}
