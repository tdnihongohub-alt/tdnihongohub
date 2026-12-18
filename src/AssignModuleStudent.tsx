import { useEffect,useState } from 'react';
import { Modal } from './ui';
import { SearchableSelect } from './SearchableSelect';
import { useApp } from './store';
import { canOpenModule } from './course-enrollment';
import { studentExistsOn } from './student-lifecycle';
import { key,monthNow,today,type Data,type Row } from './domain';

export function assignableModuleStudents(data:Data,module:Row){
 return data.students.filter(student=>student.active&&!student.deleted&&studentExistsOn(student,today())&&!canOpenModule(data,student.id,module)).sort((a,b)=>String(a.fullName||a.id).localeCompare(String(b.fullName||b.id)));
}

export function AssignModuleStudent({module,onClose}:{module:Row;onClose:()=>void}){
 const {data,enroll,refresh,notify,error:recordsError}=useApp();
 const [studentId,setStudentId]=useState(''),[busy,setBusy]=useState(false),[refreshing,setRefreshing]=useState(false),[error,setError]=useState('');
 const candidates=assignableModuleStudents(data,module);
 const selected=candidates.some(student=>student.id===studentId)?studentId:'';
 useEffect(()=>{if(studentId&&!selected)setStudentId('');},[studentId,selected]);
 return <Modal title={'Assign paid module · '+module.name} onClose={onClose}><form onSubmit={async event=>{
  event.preventDefault();setError('');
  if(!selected){setError('Choose a current, active student.');return;}
  const currentModule=data.batches.find(row=>row.id===module.id&&row.active!==false&&!row.deleted);
  if(!currentModule){setError('This module is no longer active. Close this window and refresh your records.');return;}
  setBusy(true);try{
   const previous=data.enrollments.find(e=>e.studentId===selected&&e.batchId===module.id);
   await enroll({...previous,id:key(selected,module.id),studentId:selected,batchId:module.id,courseId:currentModule.courseId,status:'active',joinedOn:previous?.joinedOn||today(),billingStartMonth:previous?.billingStartMonth||monthNow()});
   notify('Paid module assigned to student.');onClose();
  }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }}><div className="form-body"><div className="weekly-section-heading"><strong>Find a student</strong><button type="button" className="button small" disabled={refreshing||busy} onClick={async()=>{setRefreshing(true);setError('');try{await refresh();}catch(cause){setError((cause as Error).message);}finally{setRefreshing(false);}}}>{refreshing?'Refreshing…':'Refresh student list'}</button></div>
 <label className="form-field"><span>Student *</span><SearchableSelect label="Student" searchable searchLabel="Search students for paid module" searchPlaceholder="Search name, student ID, phone or email" required disabled={busy||refreshing} value={selected} onChange={event=>setStudentId(event.target.value)} options={[{value:'',label:'Choose a student'},...candidates.map(student=>({value:student.id,label:`${student.fullName} · ${student.id}`,searchText:`${student.phone||''} ${String(student.phone||'').replace(/\D/g,'')} ${student.email||''}`}))]}/></label>
 <p className="form-note">{candidates.length} active students available. Deleted students and students already assigned to this module are excluded.</p>
 {!candidates.length&&<p>No students are currently available. Register or activate a student, then refresh this list.</p>}
 <p className="form-note">Only this paid module will unlock. The student does not need to accept again. Existing attendance and payment records stay connected.</p>
 {(error||recordsError)&&<p className="error" role="alert">{error||recordsError}</p>}</div><div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={!selected||busy||refreshing}>{busy?'Assigning…':'Assign paid module'}</button></div></form></Modal>;
}
