import { ExamLandscape } from './ExamLandscape';
import { useEffect,useState,useRef } from 'react';
import { CalendarDays, Sparkles, Maximize2, X } from 'lucide-react';
import { readable,today } from './domain';
import type { Row } from './domain';
import { daysBetween } from './timetable-management';
import { useExamCalendar } from './ExamCalendar';
import { upcomingExams } from './exam-calendar';
import { useApp } from './store';
import { Link } from 'react-router-dom';
import { examTimer } from './exam-timer';
import './exam-countdown.css';

export function ExamCountdowns({courses}:{courses:Row[]}){
 const calendar=useExamCalendar();
 const {identity}=useApp();
 const [date,setDate]=useState(today);
 const [selected,setSelected]=useState<Row|null>(null);
 useEffect(()=>{
  const timer=setInterval(()=>setDate(today()),60000);
  return()=>clearInterval(timer);
 },[]);
 const exams=upcomingExams(calendar,courses,date);
 if(!exams.length)return null;
 return <section className="exam-goals" aria-label="Your exam countdowns"><div className="exam-goals-heading"><span><Sparkles size={16}/> A LITTLE CLOSER, EVERY DAY</span><p>Your next chapter starts with today.</p>{identity?.teacher&&<Link className="button small" to="/teacher/settings#exam-countdowns">Manage exams</Link>}</div><div className="exam-countdowns">{exams.map((course,index)=>{
  const remaining=daysBetween(date,course.examDate);
  return <button type="button" className={`exam-countdown exam-goal-tone-${index%3}`} aria-label={course.title+' exam countdown · open full screen'} key={course.id} onClick={()=>setSelected(course)}>
   <span className="exam-goal-art" aria-hidden="true"><i/><b>夢</b><Sparkles size={23}/></span>
   <span className="exam-countdown-label"><CalendarDays size={16}/> EXAM COUNTDOWN</span>
   <span className="exam-card-title">{course.title}</span>
   <div className="exam-goal-number" aria-label={remaining===0?'Exam day':remaining===1?'1 day left':remaining+' days left'}><strong>{remaining===0?'今日':remaining}</strong><span>{remaining===0?'Your exam day is here':remaining===1?'day to make it count':'days to make it count'}</span></div>
   <time dateTime={course.examDate}>{readable(course.examDate)}</time>
   {course.expected&&<small className="exam-expected-date">Expected date · confirm with your test organiser</small>}

   <span className="exam-goal-footer"><Maximize2 size={14}/> Open full screen</span>
  </button>;
 })}</div>{selected&&<ExamFullScreen exam={selected} onClose={()=>setSelected(null)}/>}</section>;
}


export function ExamFullScreen({exam,onClose}:{exam:Row;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);const [now,setNow]=useState(Date.now());const [full,setFull]=useState(false);
 useEffect(()=>{dialog.current?.showModal();const timer=setInterval(()=>setNow(Date.now()),1000);const change=()=>setFull(document.fullscreenElement===dialog.current);document.addEventListener('fullscreenchange',change);return()=>{clearInterval(timer);document.removeEventListener('fullscreenchange',change);if(document.fullscreenElement===dialog.current)void document.exitFullscreen().catch(()=>{});};},[]);
 const remaining=examTimer(exam.examDate,exam.examTime,now);
 function close(){if(document.fullscreenElement===dialog.current)void document.exitFullscreen().catch(()=>{});onClose();}
 return <dialog ref={dialog} className="exam-fullscreen" aria-label={exam.title+' exam countdown'} onCancel={close}><ExamLandscape/><div className="exam-fullscreen-tools"><span>TD NIHONGO HUB · YOUR NEXT CHAPTER</span><div className="actions"><button type="button" className="button" onClick={()=>{if(full)void document.exitFullscreen().catch(()=>{});else if(dialog.current?.requestFullscreen)void dialog.current.requestFullscreen().catch(()=>{});}}><Maximize2 size={16}/>{full?'Exit full screen':'Full screen'}</button><button type="button" className="button" onClick={close}><X size={18}/>Close</button></div></div><div className="exam-fullscreen-content"><span className="eyebrow">一歩ずつ。 · ONE STEP AT A TIME</span><h2>{exam.title}</h2><p>{readable(exam.examDate)}{exam.examTime?' · '+exam.examTime:' · Start of exam date'} · Sri Lanka time</p><div className="exam-timer-units" role="timer" aria-label="Time remaining until exam">{(['days','hours','minutes','seconds'] as const).map(unit=><div key={unit}><strong>{String(remaining[unit]).padStart(unit==='days'?1:2,'0')}</strong><span>{unit}</span></div>)}</div>{remaining.total===0&&<p className="exam-timer-day">Your exam date has arrived. Take a breath. You’ve got this.</p>}<blockquote>{exam.examQuote?.trim()||'A little progress today. A little more confidence tomorrow.'}</blockquote>{exam.expected&&<small>Expected date · confirm with your test organiser</small>}</div></dialog>;
}
