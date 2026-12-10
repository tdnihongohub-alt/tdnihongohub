import { Link } from 'react-router-dom';
import { batchName,courseName,readable,today } from './domain';
import { Badge,Empty,Panel } from './ui';
import { moduleColour } from './module-colour';
import type { Data } from './domain';
import type { QuizScheduleEntry } from './quiz-schedule';

export function QuizReleaseCalendar({data,entries,dates,view,selectedDate,student,onEdit}:{data:Data;entries:QuizScheduleEntry[];dates:string[];view:string;selectedDate:string;student:boolean;onEdit:(entry:QuizScheduleEntry)=>void}){
 const on=(day:string)=>entries.filter(entry=>entry.date===day);
 const label=(entry:QuizScheduleEntry)=>`${entry.kind==='assignment'?'Homework':'Quiz'} · ${entry.title}`;
 const moduleName=(entry:QuizScheduleEntry)=>entry.batchId?batchName(data,entry.batchId):courseName(data,entry.courseId);
 const colour=(entry:QuizScheduleEntry)=>moduleColour(data.batches.find(row=>row.id===entry.batchId));
 const action=(entry:QuizScheduleEntry)=>student?entry.status==='Published'&&entry.assignment?<Link className="button small" to={`/student/assignments?assignment=${encodeURIComponent(entry.assignment.id)}`}>Open {entry.kind==='assignment'?'homework':'quiz'}</Link>:<Badge>Opens at release time</Badge>:<button className="button small" onClick={()=>onEdit(entry)}>{entry.slot&&!entry.assignment?'Add questions':'Edit activity'}</button>;
 return <Panel className={view==='month'?'timetable-month-panel':''}>
  {view==='month'?<div className="month-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><div className="weekday" key={day}>{day}</div>)}{dates.map(day=><div className={`calendar-cell ${day===today()?'today':''} ${day.slice(0,7)!==selectedDate.slice(0,7)?'dim':''}`} key={day}><div className="timetable-cell-date"><span>{Number(day.slice(-2))}</span></div>{on(day).map(entry=>student&&entry.status==='Published'&&entry.assignment?<Link className="calendar-event practice-event" data-module-colour={colour(entry)} key={entry.id} to={`/student/assignments?assignment=${encodeURIComponent(entry.assignment.id)}`}>{entry.time} · {label(entry)} · {entry.status}</Link>:<button type="button" className="calendar-event practice-event" data-module-colour={colour(entry)} key={entry.id} disabled={student} onClick={()=>onEdit(entry)}>{entry.time} · {label(entry)} · {entry.status}</button>)}</div>)}</div>
  :view==='list'?<div className="quiz-schedule-list"><h3>Quiz and homework releases · {readable(selectedDate.slice(0,7))}</h3>{entries.length?entries.map(entry=><div className="list-row timetable-session-row" data-module-colour={colour(entry)} key={entry.id}><span className="time-chip">{readable(entry.date)} · {entry.time}</span><div><strong>{label(entry)}</strong><small>{moduleName(entry)} · {entry.status}</small></div>{action(entry)}</div>):<Empty title="No quiz releases scheduled this month"/>}</div>
  :dates.map(day=><div key={day}><div className="agenda-day">{new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}{day===today()&&<Badge tone="green">Today</Badge>}</div>{on(day).length?on(day).map(entry=><div className="list-row timetable-session-row practice-entry" data-module-colour={colour(entry)} key={entry.id}><span className="time-chip">{entry.time}</span><div><strong>{label(entry)}</strong><small>{moduleName(entry)} · {entry.status}</small></div>{action(entry)}</div>):<p className="agenda-empty">No quiz or homework release.</p>}</div>)}
 </Panel>;
}
