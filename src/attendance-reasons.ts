import { studentExistsOn } from './student-lifecycle';
import { key } from './domain';
import type { Data,Row } from './domain';

export function attendanceChanges(data:Data,students:Row[],batchId:string,date:string,marks:Record<string,string>,reasons:Record<string,string>){
 return students.filter(student=>studentExistsOn(student,date)).map(student=>{
  const previous=data.attendance.find(row=>row.studentId===student.id&&row.batchId===batchId&&row.date===date);
  const status=marks[student.id]??previous?.status??'Present';
  return {table:'attendance' as const,row:{...previous,id:previous?.id||key(student.id,batchId,date),studentId:student.id,batchId,date,status,absenceReason:status==='Absent'?String(reasons[student.id]??previous?.absenceReason??'').trim():''}};
 });
}
