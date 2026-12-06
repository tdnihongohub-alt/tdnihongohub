import { activeCourses,activeModules } from './active-teaching';
import type { Data, Row } from './domain';
import type { Field } from './ui';

type Values=Record<string,any>;
const byName=(a:Row,b:Row)=>String(a.title||a.name).localeCompare(String(b.title||b.name),undefined,{numeric:true});
export function teachingSelectionInitial(data:Data,row:Values):Values{
 const lesson=data.lessons.find(l=>l.id===row.lessonId);
 const batchId=row.batchId||lesson?.batchId||'';
 const module=data.batches.find(b=>b.id===batchId);
 return {...row,courseId:module?.courseId||lesson?.courseId||row.courseId||'',batchId,lessonId:row.lessonId||''};
}
export function teachingSelectionFields(data:Data):Field[]{
 return [
  {name:'courseId',label:'Course',type:'select',options:[{value:'',label:'No specific course'},...activeCourses(data).slice().sort(byName).map(c=>({value:c.id,label:c.title}))],reset:['batchId','lessonId']},
  {name:'batchId',label:'Module',type:'select',disabled:v=>!v.courseId,choices:v=>[{value:'',label:v.courseId?'No specific module':'Choose a course first'},...activeModules(data).filter(b=>v.courseId&&b.courseId===v.courseId).slice().sort(byName).map(b=>({value:b.id,label:b.name+(b.active===false?' (inactive)':'')}))],reset:['lessonId']},
  {name:'lessonId',label:'Lesson',type:'select',disabled:v=>!v.courseId,choices:v=>[{value:'',label:v.courseId?'No specific lesson':'Choose a course first'},...data.lessons.filter(l=>v.courseId&&l.courseId===v.courseId&&(!l.batchId||l.batchId===v.batchId)).slice().sort(byName).map(l=>({value:l.id,label:l.title+(l.published===false?' (draft)':'')}))]},
 ];
}
export function changeFormField(fields:Field[],values:Values,name:string,value:any):Values{
 if(values[name]===value)return values;
 return {...values,...Object.fromEntries((fields.find(f=>f.name===name)?.reset||[]).map(key=>[key,''])),[name]:value};
}
export function validateTeachingSelection(data:Data,row:Values){
 if(row.courseId&&!data.courses.some(c=>c.id===row.courseId))throw Error('Choose an existing course.');
 if(row.batchId&&!data.batches.some(b=>b.id===row.batchId&&b.courseId===row.courseId))throw Error('Choose a module in the selected course.');
 if(row.lessonId&&!data.lessons.some(l=>l.id===row.lessonId&&l.courseId===row.courseId&&(!l.batchId||l.batchId===row.batchId)))throw Error('Choose a lesson in the selected course and module.');
}
