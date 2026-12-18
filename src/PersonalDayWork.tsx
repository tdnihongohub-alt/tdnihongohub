import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from './store';
import { key,today } from './domain';
import { learningTasks,taskDone } from './learning-tasks';
import { canOpenModule } from './course-enrollment';
import { planMonday,weeklyTaskPlanId } from './daily-learning-plan';

export function PersonalDayWork({batchId,onPlan}:{batchId?:string;onPlan?:()=>void}){
 const {data,identity,studentId,save,notify}=useApp();const [busy,setBusy]=useState('');
 if(!identity||identity.teacher)return null;
 const date=today(),week=planMonday(date);
 const modules=data.batches.filter(m=>(!batchId||m.id===batchId)&&m.active!==false&&canOpenModule(data,studentId,m));
 const planned=modules.flatMap(module=>{
  const own=data.personalSchedules.find(p=>p.uid===identity.uid&&p.courseId===module.courseId&&p.batchId===module.id&&p.week===week);
  const template=data.studyPlans.find(p=>p.id===weeklyTaskPlanId(module.courseId,module.id,week));
  const dates=own?.taskDates||template?.taskDates||{};
  return learningTasks(data,module.courseId,module.id,studentId).filter(task=>dates[task.id]&&dates[task.id]<=date&&!taskDone(data,identity.uid,studentId,task)).map(task=>({task,date:dates[task.id] as string,module}));
 }).sort((a,b)=>a.date.localeCompare(b.date));
 if(!planned.length&&!onPlan)return null;
 return <section className="panel section-gap personal-day-work"><div className="pad"><div className="weekly-section-heading"><div><span className="eyebrow">ONE SMALL STEP · 今日の学び</span><h2>My planned work today</h2></div>{onPlan&&<button className="button small" onClick={onPlan}>Adjust my week</button>}</div><p className="muted">{planned.length?`${planned.length} activities ready. Work at your pace; unfinished items stay here for another try.`:'No planned work left for today. Enjoy the breathing room, or plan your next small step.'}</p>{planned.slice(0,8).map(({task,date,module})=><div className="weekly-resource" key={module.id+task.id}><input type="checkbox" aria-label={'Complete '+task.title} disabled={!!busy} onChange={async()=>{setBusy(task.id);try{await save('taskProgress',{id:key(identity.uid,module.id,task.id),uid:identity.uid,taskId:task.id,kind:task.kind,recordId:task.recordId,courseId:module.courseId,batchId:module.id,complete:true});}catch(cause){notify((cause as Error).message);}finally{setBusy('');}}}/><div><strong>{task.title}</strong><small>{module.name}{date<today()?' · Carry forward from '+date:''}</small></div><Link className="button small" to={task.kind==='assignment'?'/student/assignments?assignment='+encodeURIComponent(task.recordId):'/student/course/'+module.courseId+'?batch='+encodeURIComponent(module.id)+'&tab='+(task.kind==='recording'?'recordings':task.kind==='flashcards'?'flashcards':'tutes')}>Open</Link></div>)}{planned.length>8&&<p className="form-note">Open your module to see all {planned.length} planned activities.</p>}</div></section>;
}
