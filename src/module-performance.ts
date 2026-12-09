import { autoQuizResult } from './auto-quiz';
import { canOpenModule } from './course-enrollment';
import type { Data,Row } from './domain';
import { learningTasks,taskDone } from './learning-tasks';

export type PerformanceBand='A'|'B'|'C'|'S'|'I';
export type PerformanceSection={key:'lessons'|'attendance'|'homework'|'quizzes';label:string;earned:number;possible:number;percent:number;detail:string};
export type ModulePerformance={studentId:string;courseId:string;moduleId:string;percent:number;band:PerformanceBand;sections:PerformanceSection[];nextBand:PerformanceBand|null;pointsToNext:number;hasEvidence:boolean};

export function performanceBand(percent:number):PerformanceBand{
 if(percent>=75)return 'A';
 if(percent>=65)return 'B';
 if(percent>=55)return 'C';
 if(percent>=45)return 'S';
 return 'I';
}

export const bandName:Record<PerformanceBand,string>={A:'Excellent',B:'Strong',C:'Growing',S:'Keep going',I:'Repeat & retry'};
const nextThreshold=(percent:number):[PerformanceBand|null,number]=>{
 for(const [band,min] of [['S',45],['C',55],['B',65],['A',75]] as const)if(percent<min)return [band,min-percent];
 return [null,0];
};
const section=(key:PerformanceSection['key'],label:string,earned:number,possible:number,detail:string):PerformanceSection=>({key,label,earned,possible,percent:possible?Math.round(earned/possible*100):0,detail});
const completed=(row:Row|undefined)=>!!row&&['submitted','reviewed'].includes(row.status);

/** A separate, source-derived student/module record. No student can write a grade directly. */
export function modulePerformance(data:Data,studentId:string,moduleId:string,now=Date.now()):ModulePerformance|null{
 const module=data.batches.find(batch=>batch.id===moduleId);
 if(!module||!studentId||!canOpenModule(data,studentId,module))return null;
 const uid=data.studentLinks.find(link=>link.studentId===studentId)?.id||'';
 const tasks=learningTasks(data,module.courseId,moduleId,studentId,false,now);
 const lessonTasks=tasks.filter(task=>task.kind!=='assignment');
 const work=tasks.filter(task=>task.kind==='assignment');
 const quizzes=work.filter(task=>task.row.kind==='form');
 const homework=work.filter(task=>task.row.kind!=='form');
 const submissions=new Map(data.submissions.filter(row=>row.studentId===studentId).map(row=>[row.assignmentId,row]));
 const lessonDone=lessonTasks.filter(task=>taskDone(data,uid,studentId,task)).length;
 const attendance=[...new Map(data.attendance.filter(row=>row.studentId===studentId&&row.batchId===moduleId).map(row=>[row.date,row])).values()];
 const attended=attendance.filter(row=>['Present','Late'].includes(row.status)).length;
 const homeworkDone=homework.filter(task=>completed(submissions.get(task.recordId))).length;
 let quizPoints=0,quizSubmitted=0,quizGraded=0;
 for(const task of quizzes){
  const submission=submissions.get(task.recordId);
  if(!completed(submission))continue;
  quizSubmitted++;
  const mark=Number(submission!.mark),maximum=Number(task.row.maxMark);
  if(submission!.status==='reviewed'&&submission!.mark!==''&&submission!.mark!=null&&Number.isFinite(mark)&&maximum>0){quizPoints+=Math.max(0,Math.min(1,mark/maximum));quizGraded++;continue;}
  if(task.row.autoGrade){
   try{const result=autoQuizResult(task.row,submission!.formAnswers||{},!!submission!.timedOut);quizPoints+=result.score/result.total;quizGraded++;continue;}catch{/* Await teacher grading if the answer key changed. */}
  }
  quizPoints+=0.5;
 }
 const sections=[
  section('lessons','Lessons & materials',lessonDone,lessonTasks.length,`${lessonDone} of ${lessonTasks.length} ticked`),
  section('attendance','Attendance',attended,attendance.length,`${attended} of ${attendance.length} recorded classes attended`),
  section('homework','Homework submitted',homeworkDone,homework.length,`${homeworkDone} of ${homework.length} submitted`),
  section('quizzes','Quiz results',quizPoints,quizzes.length,`${quizSubmitted} submitted · ${quizGraded} graded`),
 ].filter(part=>part.possible>0);
 const percent=sections.length?Math.round(sections.reduce((sum,part)=>sum+part.percent,0)/sections.length):0;
 const [nextBand,pointsToNext]=nextThreshold(percent);
 return {studentId,courseId:module.courseId,moduleId,percent,band:performanceBand(percent),sections,nextBand,pointsToNext,hasEvidence:sections.length>0};
}

export function studentModulePerformance(data:Data,studentId:string,now=Date.now()):ModulePerformance[]{
 return data.batches.filter(module=>module.active!==false).map(module=>modulePerformance(data,studentId,module.id,now)).filter((record):record is ModulePerformance=>!!record&&record.hasEvidence);
}
