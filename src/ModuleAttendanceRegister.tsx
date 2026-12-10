import { useState } from 'react';
import { attendanceChanges } from './attendance-reasons';
import { currentModuleMember } from './student-roster';
import { today } from './domain';
import type { Row } from './domain';
import { useApp } from './store';

export function ModuleAttendanceRegister({module}:{module:Row}){
 const {data,batch,notify}=useApp();
 const [date,setDate]=useState(today());
 const [marks,setMarks]=useState<Record<string,string>>({});
 const [reasons,setReasons]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState(false);
 const students=data.students.filter(student=>currentModuleMember(data,student.id,module)).sort((a,b)=>String(a.fullName||a.id).localeCompare(String(b.fullName||b.id)));
 const existing=data.attendance.filter(row=>row.batchId===module.id&&row.date===date);
 async function save(){setBusy(true);try{await batch(attendanceChanges(data,students,module.id,date,marks,reasons));notify(`Attendance saved for ${module.name}.`);}catch(cause){notify((cause as Error).message);}finally{setBusy(false);}}
 return <section className="module-attendance-register" aria-label={`Mark attendance for ${module.name}`}>
  <div className="module-attendance-head"><div><h3>Mark attendance · {module.name}</h3><p>Only students with current access to this module appear here.</p></div><label>Date<input type="date" aria-label="Module attendance date" value={date} onChange={event=>{setDate(event.target.value);setMarks({});setReasons({});}}/></label></div>
  {students.length?students.map(student=>{const previous=existing.find(row=>row.studentId===student.id);const mark=marks[student.id]??previous?.status??'Present';return <div className="module-attendance-student" key={student.id}><div className="module-attendance-person"><strong>{student.fullName||student.id}</strong><div className="attendance-pick">{['Present','Absent','Late'].map(value=><button type="button" key={value} className={`${mark===value?'selected ':''}${value.toLowerCase()}`} onClick={()=>setMarks({...marks,[student.id]:value})}>{value}</button>)}</div></div>{mark==='Absent'&&<label className="attendance-reason"><span>Reason for absence (optional)</span><textarea rows={2} maxLength={300} value={reasons[student.id]??previous?.absenceReason??''} onChange={event=>setReasons({...reasons,[student.id]:event.target.value})}/></label>}</div>}):<p className="muted">No students currently have access to this module.</p>}
  <button className="button primary" type="button" disabled={!students.length||busy} onClick={()=>void save()}>{busy?'Saving…':'Save module attendance'}</button>
 </section>;
}
