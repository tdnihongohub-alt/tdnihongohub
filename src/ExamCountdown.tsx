import { useEffect,useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import { readable,today } from './domain';
import type { Row } from './domain';
import { daysBetween } from './timetable-management';
import { useExamCalendar } from './ExamCalendar';
import { upcomingExams } from './exam-calendar';
import { useApp } from './store';
import { Link } from 'react-router-dom';
import './exam-countdown.css';

export function ExamCountdowns({courses}:{courses:Row[]}){
 const calendar=useExamCalendar();
 const {identity}=useApp();
 const [date,setDate]=useState(today);
 useEffect(()=>{
  const timer=setInterval(()=>setDate(today()),60000);
  return()=>clearInterval(timer);
 },[]);
 const exams=upcomingExams(calendar,courses,date);
 if(!exams.length)return null;
 return <section className="exam-goals" aria-label="Your exam countdowns"><div className="exam-goals-heading"><span><Sparkles size={16}/> A LITTLE CLOSER, EVERY DAY</span><p>Your next chapter starts with today.</p>{identity?.teacher&&<Link className="button small" to="/teacher/settings#exam-countdowns">Manage exams</Link>}</div><div className="exam-countdowns">{exams.map((course,index)=>{
  const remaining=daysBetween(date,course.examDate);
  return <article className={`exam-countdown exam-goal-tone-${index%3}`} aria-label={course.title+' exam countdown'} key={course.id}>
   <span className="exam-goal-art" aria-hidden="true"><i/><b>夢</b><Sparkles size={23}/></span>
   <span className="exam-countdown-label"><CalendarDays size={16}/> EXAM COUNTDOWN</span>
   <h2>{course.title}</h2>
   <div className="exam-goal-number" aria-label={remaining===0?'Exam day':remaining===1?'1 day left':remaining+' days left'}><strong>{remaining===0?'今日':remaining}</strong><span>{remaining===0?'Your exam day is here':remaining===1?'day to make it count':'days to make it count'}</span></div>
   <time dateTime={course.examDate}>{readable(course.examDate)}</time>
   {course.expected&&<small className="exam-expected-date">Expected date · confirm with your test organiser</small>}
   <p>{course.examQuote?.trim()||'One question today is one more thing you’ll know on exam day.'}</p>
   <span className="exam-goal-footer"><span lang="ja">一歩ずつ。</span> One step at a time.</span>
  </article>;
 })}</div></section>;
}

