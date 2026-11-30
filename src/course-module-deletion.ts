import { assignmentBatchIds } from './assignment-audience';
import { tables,type Data,type Row,type Table } from './domain';

export function deletionBlocker(data:Data,table:Table,row:Row):string{
 if(table==='batches'){
  const id=row.id;
  const linked=[
   ['student enrolments',data.enrollments.some(item=>item.batchId===id)],
   ['lessons',data.lessons.some(item=>item.batchId===id)],
   ['assignments or quizzes',data.assignments.some(item=>assignmentBatchIds(item).includes(id))],
   ['class sessions',data.sessions.some(item=>item.batchId===id)],
   ['attendance records',data.attendance.some(item=>item.batchId===id)],
   ['payment records',data.payments.some(item=>item.batchId===id)||data.feeMonths.some(item=>item.batchId===id)],
   ['announcements or teaching tasks',data.announcements.some(item=>item.batchId===id)||data.tasks.some(item=>item.batchId===id)],
  ].find(([,used])=>used);
  const other=tables.find(name=>name!=='batches'&&data[name].some(item=>item.batchId===id));
  return linked?`This module still has ${linked[0]}. Keep it deactivated to preserve those records.`:other?`This module still has linked ${other} records. Keep it deactivated to preserve them.`:'';
 }
 if(table==='courses'){
  const id=row.id;
  const linked=[
   ['modules',data.batches.some(item=>item.courseId===id)],
   ['student course access',data.courseAccess.some(item=>item.courseId===id)],
   ['lessons',data.lessons.some(item=>item.courseId===id)],
   ['assignments or quizzes',data.assignments.some(item=>item.courseId===id)],
   ['practice questions',data.questions.some(item=>item.courseId===id)],
  ].find(([,used])=>used);
  const other=tables.find(name=>name!=='courses'&&data[name].some(item=>item.courseId===id));
  return linked?`This course still has ${linked[0]}. Remove those empty records first, or keep the course deactivated.`:other?`This course still has linked ${other} records. Keep it deactivated to preserve them.`:'';
 }
 return 'Only courses and modules can be deleted here.';
}
