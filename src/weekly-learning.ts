import { lessonMonth,monthTitle } from './lesson-months';
import { lessonActivityIds } from './lesson-activities';
import { cultureSyllabus } from './culture-syllabus';
import { canOpenModule } from './course-enrollment';
import { assignmentAppliesToBatch } from './assignment-audience';
import { openFreeCourse } from './free-squads';
import type { Data, Row } from './domain';
import { assignmentForStudent } from './assignment-audience';
import { assignmentReleased } from './assignment-scheduling';
import { key,today } from './domain';
export type TeachingModule={id:string;courseId:string;batchId:string;title:string;category:string;active:boolean};
export function teachingModules(data:Data,studentId:string,uid:string,teacher=false,courseId?:string):TeachingModule[]{
 const batches=teacher?data.batches.filter(b=>b.active!==false&&data.courses.some(c=>c.id===b.courseId&&c.active!==false)):data.batches.filter(b=>canOpenModule(data,studentId,b));
 const modules:TeachingModule[]=batches.filter(b=>!courseId||b.courseId===courseId).flatMap(b=>{const c=data.courses.find(c=>c.id===b.courseId);return c?[{id:`batch:${b.id}`,courseId:c.id,batchId:b.id,title:b.name,category:c.category,active:!!b.active}]:[];});
 if(courseId)return modules.sort((a,b)=>a.title.localeCompare(b.title,undefined,{numeric:true}));
 const courses=teacher?data.courses.filter(c=>c.active!==false&&!data.batches.some(b=>b.courseId===c.id&&b.active!==false)):data.courses.filter(c=>!modules.some(m=>m.courseId===c.id)&&(data.courseAccess.some(a=>a.studentId===studentId&&a.courseId===c.id&&a.active)||openFreeCourse(c)&&data.savedCourses.some(s=>s.uid===uid&&s.courseId===c.id)));
 modules.push(...courses.map(c=>({id:`course:${c.id}`,courseId:c.id,batchId:'',title:c.title,category:c.category,active:c.active!==false})));return modules.sort((a,b)=>a.title.localeCompare(b.title,undefined,{numeric:true}));
}
export function moduleLessons(data:Data,courseId:string,batchId:string,studentId:string,teacher=false){return data.lessons.filter(l=>l.courseId===courseId&&(!l.batchId||l.batchId===batchId)&&(teacher||l.published&&assignmentForStudent(l,data,studentId))).sort((a,b)=>(Number(a.weekNumber)||Infinity)-(Number(b.weekNumber)||Infinity)||`${a.module}|${a.title}`.localeCompare(`${b.module}|${b.title}`,undefined,{numeric:true}));}
export const sectionTypes=['week','topic','category','lesson'] as const;
export function sectionLabel(row:Row){const type=sectionTypes.includes(row.sectionType)?row.sectionType:'week';return type[0].toUpperCase()+type.slice(1);}
export function weekGroups(lessons:Row[]){
 const groups=new Map<string,{key:string;label:string;number:number;title:string;lessons:Row[];month?:string}>();const reserved=new Set(lessons.map(l=>Number(l.weekNumber)).filter(n=>n>0));let next=1;
 lessons.forEach(lesson=>{while(reserved.has(next))next++;const number=Number(lesson.weekNumber)>0?Number(lesson.weekNumber):next++;const label=sectionLabel(lesson),month=lessonMonth(lesson),key=(month?month+'|':'')+label+':'+number;const group=groups.get(key)||{key,label,number,title:lesson.weekTitle||lesson.title,lessons:[] as Row[],...(month?{month}:{})};group.lessons.push(lesson);groups.set(key,group);});
 return [...groups.values()].sort((a,b)=>(b.month||'').localeCompare(a.month||'')||a.number-b.number);
}
export function assignmentSection(data:Data,assignment:Row){
 const lesson=data.lessons.find(l=>l.id===assignment.lessonId||lessonActivityIds(l).includes(assignment.id));
 if(!lesson)return '';
 return `${lessonMonth(lesson)?monthTitle(lessonMonth(lesson))+' · ':''}${sectionLabel(lesson)}${Number(lesson.weekNumber)>0?' '+lesson.weekNumber:''}: ${lesson.weekTitle||lesson.title}`;
}
export function nextWeekNumber(data:Data,courseId:string,batchId:string,month?:string){const groups=weekGroups(moduleLessons(data,courseId,batchId,'',true).filter(row=>month===undefined||lessonMonth(row)===month));return Math.max(0,...groups.map(w=>w.number))+1;}
export function weeklyWork(data:Data,lessons:Row[],courseId:string,batchId:string,studentId:string,teacher=false){const ids=new Set(lessons.map(l=>l.id)),quizzes=new Set(lessons.flatMap(lessonActivityIds));return data.assignments.filter(a=>a.courseId===courseId&&assignmentAppliesToBatch(a,batchId)&&(ids.has(a.lessonId)||quizzes.has(a.id))&&(teacher||assignmentReleased(a)&&assignmentForStudent(a,data,studentId)));}
export type NoticeKind='announcement'|'session'|'lesson'|'assignment'|'community';
export function noticeVersion(row:Row,kind:NoticeKind){
 if(kind==='community')return String(row.updatedAt||'');
 if(kind==='lesson'||kind==='assignment')return String(row.contentUpdatedAt||row.publishedAt||'');
 const fields=kind==='announcement'?['title','body','batchId','courseId']:['title','date','time','duration','status','zoomUrl','batchId','courseId'];const value=JSON.stringify(fields.map(k=>row[k]??''));let hash=2166136261;for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);return (hash>>>0).toString(16);
}
export function noticeRead(data:Data,uid:string,row:Row,kind:NoticeKind){return data.contentReads.some(r=>r.uid===uid&&r.recordId===row.id&&r.kind===kind&&r.version===noticeVersion(row,kind));}
export function studentNotices(data:Data,studentId:string,now=Date.now()){
 const active=new Set(data.batches.filter(b=>canOpenModule(data,studentId,b)).map(b=>b.id));
 const activeStudent=data.students.some(s=>s.id===studentId&&s.active&&!s.deleted);
 const courses=new Set(data.courseAccess.filter(a=>activeStudent&&a.studentId===studentId&&a.active).map(a=>a.courseId));
 const recent=(row:Row)=>{const stamp=Date.parse(row.contentUpdatedAt||row.publishedAt||'');const notesOnly=row.notesPublished&&!row.recordingUrl&&!row.resourceUrl&&!row.tutes?.length;const time=Math.max(stamp,Number(row.releaseAt||0),Number(notesOnly?row.notesReleaseAt||0:0));return Number.isFinite(time)&&time<=now&&time>=now-60*86400000;};
 const lessonReady=(row:Row)=>!!(row.recordingUrl||row.resourceUrl||row.tutes?.length||row.hasFlashcards||row.hasManagedNotes&&row.notesPublished&&Number(row.notesReleaseAt||0)<=now);
 const community=data.settings.find(row=>row.id==='communityNotices'&&row.notices?.length&&row.updatedAt);
 return [
  ...data.announcements.filter(a=>a.batchId?active.has(a.batchId):courses.has(a.courseId)).map(row=>({row,kind:'announcement' as const})),
  ...data.sessions.filter(s=>active.has(s.batchId)&&s.date>=today()).map(row=>({row,kind:'session' as const})),
  ...data.lessons.filter(l=>l.published&&lessonReady(l)&&recent(l)&&(l.visibility==='public'&&!l.batchId||assignmentForStudent(l,data,studentId))).map(row=>({row,kind:'lesson' as const})),
  ...data.assignments.filter(a=>assignmentReleased(a,now)&&recent(a)&&assignmentForStudent(a,data,studentId)).map(row=>({row,kind:'assignment' as const})),
  ...(community?[{row:community,kind:'community' as const}]:[]),
 ];
}

export type NoticeReceipt={id:string;uid:string;kind:NoticeKind|'theme';recordId:string;version:string;courseId:string;batchId:string};
export function noticeReceipt(uid:string,kind:NoticeKind,row:Row,courseId=row.courseId):NoticeReceipt{
 return {id:key(uid,kind,row.id),uid,kind,recordId:row.id,version:noticeVersion(row,kind),courseId:courseId||'',batchId:row.batchId||''};
}

export function cultureTopicGroups(lessons:Row[]){
 return cultureSyllabus.map(topic=>({key:'Topic:'+topic.number,label:'Topic',number:topic.number,title:topic.title,subtopics:topic.subtopics,lessons:lessons.filter(l=>Number(l.cultureSyllabusTopic||l.weekNumber)===topic.number)}));
}
