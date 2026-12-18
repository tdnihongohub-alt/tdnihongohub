import { addDays } from './domain';
import type { LearningTask } from './learning-tasks';
export const dayLabels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export function planMonday(date:string){const day=new Date(date+'T12:00:00Z').getUTCDay();return addDays(date,-((day+6)%7));}
export function spreadLearningTasks(tasks:LearningTask[],week:string,days:number[]){
 const selected=[...new Set(days)].filter(d=>Number.isInteger(d)&&d>=0&&d<7).sort((a,b)=>a-b);
 if(!selected.length)throw Error('Choose at least one study day.');
 const loads=selected.map(()=>0),dates:Record<string,string>={};
 for(const task of tasks){
  const index=loads.indexOf(Math.min(...loads));dates[task.id]=addDays(week,selected[index]);
  loads[index]+=task.kind==='recording'?30:task.kind==='assignment'?15:10;
 }
 return dates;
}
export function cleanTaskDates(tasks:LearningTask[],dates:Record<string,string>,week:string){
 const ids=new Set(tasks.map(t=>t.id));return Object.fromEntries(Object.entries(dates).filter(([id,date])=>ids.has(id)&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=week&&date<=addDays(week,6)));
}
export const weeklyTaskPlanId=(courseId:string,batchId:string,week:string)=>`daily-tasks-${courseId}_${batchId}_${week}`;
