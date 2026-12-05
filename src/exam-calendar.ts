import type { Row } from './domain';
import { validDate } from './timetable-management';

export function nextJlptDate(date:string){
 if(!validDate(date))throw Error('Choose a valid date.');
 const year=Number(date.slice(0,4));
 for(const y of [year,year+1])for(const month of [7,12]){
  const first=new Date(Date.UTC(y,month-1,1));
  const day=1+(7-first.getUTCDay())%7;
  const candidate=`${y}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  if(candidate>=date)return candidate;
 }
 throw Error('Could not calculate the next JLPT date.');
}

export function calendarExams(row:Row|undefined,courses:Row[]):Row[]{
 const builtIn:Row[]=[{id:'jlpt-next',title:'JLPT · Next exam',schedule:'jlpt',examQuote:'One word, one question, one step closer. がんばって！',published:true},
  ...courses.filter(c=>c.active!==false&&!c.deleted&&validDate(c.examDate||'')).map(c=>({id:'course-'+c.id,sourceCourseId:c.id,title:c.title,schedule:'fixed',examDate:c.examDate,examQuote:c.examQuote||'',published:true}))];
 const saved:Row[]=Array.isArray(row?.entries)?row.entries:[];
 const allowedCourses=new Set(courses.filter(c=>c.active!==false&&!c.deleted).map(c=>c.id));
 return [...new Map([...builtIn,...saved.filter(e=>!e.sourceCourseId||allowedCourses.has(e.sourceCourseId))].map(e=>[e.id,e])).values()].filter(e=>!e.deleted);
}

export function upcomingExams(row:Row|undefined,courses:Row[],date:string):Row[]{
 return calendarExams(row,courses).filter(e=>e.published!==false).map(e=>{
  const examDate=e.schedule==='jlpt'?nextJlptDate(date):e.examDate;
  return {...e,examDate,expected:e.schedule==='jlpt'&&Number(examDate.slice(0,4))>2026};
 }).filter(e=>validDate(e.examDate||'')&&e.examDate>=date).sort((a,b)=>a.examDate.localeCompare(b.examDate));
}

export function examCalendarRecord(previous:Row|undefined,exam:Row):Row{
 const entries:Row[]=Array.isArray(previous?.entries)?previous.entries:[];
 if(!exam.id)throw Error('Choose an exam.');
 if(!exam.deleted){
  if(!String(exam.title||'').trim()||String(exam.title).length>100)throw Error('Enter an exam title up to 100 characters.');
  if(!['fixed','jlpt'].includes(exam.schedule))throw Error('Choose a fixed date or the next JLPT exam.');
  if(exam.schedule==='fixed'&&!validDate(exam.examDate||''))throw Error('Choose a valid exam date.');
  if(exam.examTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(exam.examTime))throw Error('Choose a valid exam time.');
  if(String(exam.examQuote||'').length>280)throw Error('Keep the motivation within 280 characters.');
  if(!entries.some(e=>e.id===exam.id)&&entries.length>=100)throw Error('Up to 100 exam records can be saved.');
 }
 return {...previous,id:'examCalendar',entries:[...entries.filter(e=>e.id!==exam.id),{...exam,title:String(exam.title||'').trim()}],updatedAt:new Date().toISOString()};
}
