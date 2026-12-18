import { attendanceMemberOn } from './student-lifecycle';
import { AttendanceMarkTable } from './AttendanceTable';
import { useState } from 'react';
import { attendanceChanges } from './attendance-reasons';
import { today } from './domain';
import type { Row } from './domain';
import { useApp } from './store';

export function ModuleAttendanceRegister({module}:{module:Row}){
 const {data,batch,notify}=useApp();
 const [date,setDate]=useState(today());
 const [marks,setMarks]=useState<Record<string,string>>({});
 const [reasons,setReasons]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState(false);
 const students=data.students.filter(student=>attendanceMemberOn(data,student,module,date)).sort((a,b)=>String(a.fullName||a.id).localeCompare(String(b.fullName||b.id)));
 const existing=data.attendance.filter(row=>row.batchId===module.id&&row.date===date);
 async function save(){setBusy(true);try{await batch(attendanceChanges(data,students,module.id,date,marks,reasons));notify(`Attendance saved for ${module.name}.`);}catch(cause){notify((cause as Error).message);}finally{setBusy(false);}}
 return <section className="module-attendance-register" aria-label={`Mark attendance for ${module.name}`}>
  <div className="module-attendance-head"><div><h3>Mark attendance · {module.name}</h3><p>The roster follows the selected date, registration date and module access. Earlier attendance remains in the monthly history.</p></div><label>Date<input type="date" aria-label="Module attendance date" value={date} onChange={event=>{setDate(event.target.value);setMarks({});setReasons({});}}/></label></div>
  {students.length?<AttendanceMarkTable students={students} records={existing} date={date} marks={marks} reasons={reasons} onMark={(id,value)=>setMarks(previous=>({...previous,[id]:value}))} onReason={(id,value)=>setReasons(previous=>({...previous,[id]:value}))}/>:<p className="muted">No students are eligible for this module on the selected date.</p>}
  <button className="button primary" type="button" disabled={!students.length||busy} onClick={()=>void save()}>{busy?'Saving…':'Save module attendance'}</button>
 </section>;
}
