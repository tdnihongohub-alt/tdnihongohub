import { assignmentBatchIds,assignmentBatchScoped,assignmentForStudent } from './assignment-audience';
import { sriLankaInput } from './assignment-scheduling';
import type { Data,Row } from './domain';
import type { PracticeSlot } from './practice-schedule';

export type QuizScheduleEntry={id:string;date:string;time:string;title:string;courseId:string;batchId:string;kind:string;status:string;assignment?:Row;slot?:PracticeSlot};

export function quizScheduleEntries(data:Data,slots:PracticeSlot[],options:{from:string;to:string;courseId:string;batchId:string;student:boolean;studentId:string;allowedCourses?:Set<string>;search?:string;now?:number}):QuizScheduleEntry[]{
 const {from,to,courseId,batchId,student,studentId,allowedCourses}=options;
 const search=(options.search||'').toLowerCase().trim(),now=options.now??Date.now();
 const inCourse=(id:string)=>courseId?courseId===id:!student||!!allowedCourses?.has(id);
 const matches=(entry:QuizScheduleEntry)=>entry.date>=from&&entry.date<=to&&inCourse(entry.courseId)&&(!batchId||!entry.batchId||entry.batchId===batchId)&&(!search||[entry.title,entry.date,entry.time,data.batches.find(row=>row.id===entry.batchId)?.name||''].join(' ').toLowerCase().includes(search));
 const recurring=slots.flatMap(slot=>{
  const assignment=slot.assignment;
  if(student&&(!assignment?.published||!assignmentForStudent(assignment,data,studentId)))return [];
  const status=!assignment?'Questions needed':!assignment.published?'Draft':Number(assignment.releaseAt||0)>now?'Scheduled':'Published';
  return [{id:slot.id,date:slot.date,time:slot.series.time,title:assignment?.title||slot.series.title,courseId:slot.series.courseId,batchId:slot.series.batchId,kind:assignment?.kind||slot.series.kind,status,assignment,slot}];
 });
 const recurringIds=new Set(recurring.map(entry=>entry.id));
 const standalone=data.assignments.flatMap(assignment=>{
  if(recurringIds.has(assignment.id)||!Number(assignment.releaseAt))return [];
  if(student&&(!assignment.published||!assignmentForStudent(assignment,data,studentId)))return [];
  const local=sriLankaInput(Number(assignment.releaseAt));
  const ids=assignmentBatchIds(assignment);
  const moduleId=ids.length===1?ids[0]:'';
  if(batchId&&assignmentBatchScoped(assignment)&&!ids.includes(batchId))return [];
  return [{id:assignment.id,date:local.slice(0,10),time:local.slice(11,16),title:assignment.title,courseId:assignment.courseId,batchId:moduleId,kind:assignment.kind,status:!assignment.published?'Draft':Number(assignment.releaseAt)>now?'Scheduled':'Published',assignment}];
 });
 return [...recurring,...standalone].filter(matches).sort((a,b)=>(a.date+a.time+a.title).localeCompare(b.date+b.time+b.title));
}

export function anytimeQuizEntries(data:Data,options:{courseId:string;batchId:string;student:boolean;studentId:string;allowedCourses?:Set<string>;search?:string}):QuizScheduleEntry[]{
 const search=(options.search||'').toLowerCase().trim();
 return data.assignments.filter(assignment=>{
  if(!assignment.published||Number(assignment.releaseAt||0)>0||assignment.practiceSeriesId)return false;
  if(options.courseId&&assignment.courseId!==options.courseId)return false;
  if(options.student&&(!options.allowedCourses?.has(assignment.courseId)||!assignmentForStudent(assignment,data,options.studentId)))return false;
  const ids=assignmentBatchIds(assignment);
  if(options.batchId&&assignmentBatchScoped(assignment)&&!ids.includes(options.batchId))return false;
  return !search||[assignment.title,data.courses.find(course=>course.id===assignment.courseId)?.title||'',...ids.map(id=>data.batches.find(module=>module.id===id)?.name||'')].join(' ').toLowerCase().includes(search);
 }).map(assignment=>({id:assignment.id,date:'',time:'',title:assignment.title,courseId:assignment.courseId,batchId:assignmentBatchIds(assignment).length===1?assignmentBatchIds(assignment)[0]:'',kind:assignment.kind||'assignment',status:'Published',assignment})).sort((a,b)=>a.title.localeCompare(b.title));
}
