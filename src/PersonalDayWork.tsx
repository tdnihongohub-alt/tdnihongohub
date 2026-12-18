import { personalWeekDates } from './personal-week-dates';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from './store';
import { addDays,key,readable,today } from './domain';
import { learningTasks,taskDone } from './learning-tasks';
import { canOpenModule } from './course-enrollment';
import { dayLabels,planMonday,weeklyTaskPlanId } from './daily-learning-plan';

export function PersonalDayWork({batchId,onPlan}:{batchId?:string;onPlan?:(week:string)=>void}){
 const {data,identity,studentId,save,notify}=useApp();const [busy,setBusy]=useState(''),[week,setWeek]=useState(()=>planMonday(today()));
 if(!identity||identity.teacher)return null;
 const modules=data.batches.filter(m=>(!batchId||m.id===batchId)&&m.active!==false&&canOpenModule(data,studentId,m));
 const planned=modules.flatMap(module=>{
  const own=data.personalSchedules.find(p=>p.uid===identity.uid&&p.courseId===module.courseId&&p.batchId===module.id&&p.week===week);
  const template=data.studyPlans.find(p=>p.id===weeklyTaskPlanId(module.courseId,module.id,week));
  let cached:any;try{cached=JSON.parse(localStorage.getItem('td-personal-days-'+key(identity.uid,module.courseId,module.id,week))||'null');}catch{}
  const dates=personalWeekDates(own,template,cached,week);
  return learningTasks(data,module.courseId,module.id,studentId).filter(task=>dates[task.id]&&dates[task.id]>=week&&dates[task.id]<=addDays(week,6)).map(task=>({task,date:dates[task.id] as string,module,complete:!!taskDone(data,identity.uid,studentId,task)}));
 }).sort((a,b)=>a.date.localeCompare(b.date));
 if(!planned.length&&!onPlan)return null;
 const complete=planned.filter(item=>item.complete).length;
 return <section className="panel section-gap personal-day-work"><div className="pad"><div className="weekly-section-heading"><div><span className="eyebrow">ONE SMALL STEP · 今週の学び</span><h2>My weekly learning timetable</h2></div>{onPlan&&<button className="button small" onClick={()=>onPlan(week)}>Adjust my week</button>}</div><div className="toolbar"><button type="button" className="button small" aria-label="Previous planned week" onClick={()=>setWeek(addDays(week,-7))}>←</button><strong>{readable(week)} – {readable(addDays(week,6))}</strong><button type="button" className="button small" aria-label="Next planned week" onClick={()=>setWeek(addDays(week,7))}>→</button><button type="button" className="button small" onClick={()=>setWeek(planMonday(today()))}>This week</button><span>{complete} / {planned.length} activities complete</span></div><p className="muted">Your edited plan appears here automatically. Tick each activity on its planned day. Completed work stays visible, and quiz marks still come from your answers.</p><div className="table-wrap"><table className="personal-week-timetable"><thead><tr><th>Day</th><th>Planned work & daily ticks</th></tr></thead><tbody>{Array.from({length:7},(_,index)=>{const date=addDays(week,index),items=planned.filter(item=>item.date===date);return <tr key={date} className={date===today()?'planned-today':''}><th scope="row">{dayLabels[index]}<small>{readable(date)}{date===today()?' · Today':''}</small></th><td>{items.length?items.map(({task,module,complete})=><div className={'daily-timetable-task'+(complete?' completed':'')} key={module.id+task.id}><input type="checkbox" aria-label={'Complete '+task.title} checked={complete} disabled={!!busy} onChange={async event=>{const checked=event.target.checked;setBusy(task.id);try{await save('taskProgress',{id:key(identity.uid,module.id,task.id),uid:identity.uid,taskId:task.id,kind:task.kind,recordId:task.recordId,courseId:module.courseId,batchId:module.id,complete:checked});}catch(cause){notify((cause as Error).message);}finally{setBusy('');}}}/><div><strong>{task.title}</strong><small>{module.name}{complete?' · Completed':date<today()?' · Ready when you are':''}</small></div><Link className="button small" to={task.kind==='assignment'?'/student/assignments?assignment='+encodeURIComponent(task.recordId):'/student/course/'+module.courseId+'?batch='+encodeURIComponent(module.id)+'&tab='+(task.kind==='recording'?'recordings':task.kind==='flashcards'?'flashcards':'tutes')}>Open</Link></div>):<span className="muted">Room to rest 🌱 · No activities planned</span>}</td></tr>;})}</tbody></table></div>{!planned.length&&onPlan&&<p className="form-note">Choose Adjust my week to spread your lessons and quizzes into days.</p>}</div></section>;
}
