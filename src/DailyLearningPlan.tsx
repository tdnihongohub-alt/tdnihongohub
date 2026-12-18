import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from './store';
import { Modal } from './ModalWindow';
import { addDays,key,readable,today } from './domain';
import type { LearningTask } from './learning-tasks';
import { taskDone } from './learning-tasks';
import { cleanTaskDates,dayLabels,planMonday,spreadLearningTasks,weeklyTaskPlanId } from './daily-learning-plan';
import './learning-experience.css';

export function DailyLearningPlan({tasks,teacher,courseId,batchId,title,onClose,onMark,onOpen}:{tasks:LearningTask[];teacher:boolean;courseId:string;batchId:string;title?:string;onClose:()=>void;onMark?:(tasks:LearningTask[],complete:boolean)=>void;onOpen?:(task:LearningTask)=>void}){
 const {data,identity,studentId,save,notify}=useApp();
 const [week,setWeek]=useState(planMonday(today())),[days,setDays]=useState([0,1,2,3,4]);
 const initialWeek=planMonday(today());
 const getSaved=(start:string)=>{
  const template=data.studyPlans.find(p=>p.id===weeklyTaskPlanId(courseId,batchId,start));
  const own=data.personalSchedules.find(p=>p.uid===identity?.uid&&p.courseId===courseId&&p.batchId===batchId&&p.week===start);
  let cached:any;try{cached=JSON.parse(localStorage.getItem('td-personal-days-'+key(identity?.uid||'',courseId,batchId,start))||'null');}catch{}
  const local=cached?.taskDates||cached;const newer=Date.parse(cached?.updatedAt||'1970-01-01')>Date.parse(own?.updatedAt||'1970-01-01');
  return teacher?template?.taskDates||{}:newer?local:own?.taskDates||local||template?.taskDates||{};
 };
 const [dates,setDates]=useState<Record<string,string>>(()=>cleanTaskDates(tasks,getSaved(initialWeek),initialWeek));
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const visible=tasks.filter(t=>teacher?t.row.published:t.row.published!==false);
 const availableDays=Array.from({length:7},(_,index)=>addDays(week,index));
 async function persist(){
  if(!identity)return;setError('');setBusy(true);
  try{
   const ids=new Set(visible.map(t=>t.id));const taskDates={...Object.fromEntries(Object.entries(getSaved(week)).filter(([id])=>!ids.has(id))),...cleanTaskDates(visible,dates,week)};
   if(Object.keys(taskDates).length>500)throw Error('Plan up to 500 activities in one week.');
   if(teacher){await save('studyPlans',{id:weeklyTaskPlanId(courseId,batchId,week),kind:'weekly-tasks',title:title||'Weekly learning',courseId,batchId,week,taskDates,published:true,updatedAt:new Date().toISOString()});}
   else{
    const row={id:key(identity.uid,courseId,batchId,week),uid:identity.uid,courseId,batchId,week,taskDates,updatedAt:new Date().toISOString()};
    try{localStorage.setItem('td-personal-days-'+key(identity.uid,courseId,batchId,week),JSON.stringify(row));}catch{}
    await save('personalSchedules',row);
   }
   notify(teacher?'Weekly guide published. Students can adapt it to their own days.':'Your personal week is saved. You can move tasks whenever you need.');onClose();
  }catch(cause){setError((teacher?'':'Your plan is kept on this device. It could not sync yet: ')+(cause as Error).message);}finally{setBusy(false);}
 }
 return <Modal title={teacher?'Plan a gentle learning week':'My week, my pace'} onClose={onClose}><div className="pad daily-learning-planner"><p>{teacher?'Choose manageable daily work from the published lessons and quizzes. Students can adjust their own copy.':'Spread your work across days that suit you. This changes your own plan and keeps lesson order and deadlines in place.'}</p><div className="toolbar"><label>Week starting<input aria-label="Learning plan week" type="date" value={week} onChange={event=>{if(!event.target.value)return;const start=planMonday(event.target.value);setWeek(start);setDates(cleanTaskDates(visible,getSaved(start),start));}}/></label><span>{readable(week)} – {readable(addDays(week,6))}</span></div><div className="daily-plan-days">{dayLabels.map((label,index)=><label key={label}><input type="checkbox" checked={days.includes(index)} onChange={e=>setDays(previous=>e.target.checked?[...previous,index]:previous.filter(d=>d!==index))}/>{label}</label>)}<button type="button" className="button small" disabled={!days.length||busy} onClick={()=>setDates(spreadLearningTasks(visible,week,days))}>Spread work across these days</button><button type="button" className="button small" onClick={()=>setDates(cleanTaskDates(visible,getSaved(week),week))}>Reset to saved plan</button></div><p className="form-note">A starting estimate: recording 30 min · quiz / homework 15 min · notes or cards 10 min. You can move anything below; deadlines still apply.</p>
  <div className="table-wrap"><table><thead><tr><th>Done</th><th>Lesson / activity</th><th>My study day</th><th>Open</th></tr></thead><tbody>{visible.map(task=><tr key={task.id}><td>{!teacher&&onMark?<input type="checkbox" aria-label={'Complete '+task.title} checked={!!taskDone(data,identity?.uid||'',studentId,task)} onChange={e=>onMark([task],e.target.checked)}/>:<span>—</span>}</td><td><strong>{task.title}</strong><small>{task.kind==='assignment'?(task.row.kind==='form'?'Quiz':'Homework'):task.kind}{task.row.dueDate?' · Due '+readable(task.row.dueDate):''}</small></td><td><select aria-label={'Study day for '+task.title} value={dates[task.id]||''} onChange={e=>setDates(previous=>({...previous,[task.id]:e.target.value}))}><option value="">Not planned yet</option>{availableDays.map((date,index)=><option key={date} value={date}>{dayLabels[index]} · {readable(date)}</option>)}</select></td><td>{!teacher&&task.kind==='assignment'?<Link className="button small" to={'/student/assignments?assignment='+encodeURIComponent(task.recordId)}>Open quiz / work</Link>:onOpen?<button type="button" className="text-link" onClick={()=>{onClose();onOpen(task);}}>Open</button>:null}</td></tr>)}</tbody></table></div>
  <div className="daily-plan-summary">{availableDays.map((date,index)=>{const dayTasks=visible.filter(t=>dates[t.id]===date);return <div key={date}><strong>{dayLabels[index]}</strong><span>{dayTasks.length} activities</span><small>{dayTasks.length?'One step at a time':'Room to rest 🌱'}</small></div>;})}</div>{error&&<p className="error" role="alert">{error}</p>}<div className="actions"><button className="button" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy} onClick={()=>void persist()}>{busy?'Saving…':teacher?'Publish weekly guide':'Save my personal week'}</button></div>
 </div></Modal>;
}
