import { canOpenModule } from './course-enrollment';
import type { Data,Row } from './domain';
import { learningTasks,taskDone } from './learning-tasks';
import { modulePerformance } from './module-performance';
import type { ModulePerformance } from './module-performance';

export type ClassProgressRow={student:Row;activities:number;complete:number;quizzes:number;quizzesComplete:number;percent:number;latestQuizAt:string;performance:ModulePerformance|null};

export function classProgress(data:Data,batchId:string,now=Date.now()):ClassProgressRow[]{
 const module=data.batches.find(batch=>batch.id===batchId);
 if(!module)return [];
 return data.students.filter(student=>student.active!==false&&canOpenModule(data,student.id,module)).map(student=>{
  const uid=data.studentLinks.find(link=>link.studentId===student.id)?.id||'';
  const activities=learningTasks(data,module.courseId,batchId,student.id,false,now);
  const quizzes=activities.filter(task=>task.kind==='assignment'&&(task.row.kind==='form'||task.row.autoGrade));
  const complete=activities.filter(task=>taskDone(data,uid,student.id,task)).length;
  const quizzesComplete=quizzes.filter(task=>taskDone(data,uid,student.id,task)).length;
  const latest=data.submissions.filter(submission=>submission.studentId===student.id&&quizzes.some(task=>task.recordId===submission.assignmentId)&&['submitted','reviewed','returned'].includes(submission.status)).sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')))[0];
  return {student,activities:activities.length,complete,quizzes:quizzes.length,quizzesComplete,percent:activities.length?Math.round(complete/activities.length*100):0,latestQuizAt:latest?.submittedAt||'',performance:modulePerformance(data,student.id,batchId,now)};
 }).sort((a,b)=>a.student.fullName.localeCompare(b.student.fullName));
}
