import { useState } from 'react';
import { useApp } from './store';
import type { Data } from './domain';
import { activeCourses,activeModules } from './active-teaching';
import { currentCourseMember,currentModuleMember } from './student-roster';
import './learning-experience.css';

export function studentLocations(data:Data,courseId='',batchId=''){
 const module=data.batches.find(b=>b.id===batchId),counts=new Map<string,{label:string;count:number}>();let missing=0,total=0;
 for(const student of data.students.filter(s=>s.active!==false&&!s.deleted&&(!courseId||currentCourseMember(data,s.id,courseId))&&(!module||currentModuleMember(data,s.id,module)))){
  total++;
  const user=data.users.find(u=>u.id===data.studentLinks.find(l=>l.studentId===student.id)?.id);
  const city=String(student.city||user?.city||'').normalize('NFKC').trim().replace(/\s+/g,' ');
  if(!city){missing++;continue;}
  const key=city.toLocaleLowerCase(),previous=counts.get(key);counts.set(key,{label:previous?.label||city,count:(previous?.count||0)+1});
 }
 return {total,missing,locations:[...counts.values()].sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label))};
}
const colours=['#c14980','#507cc4','#329b85','#d19734','#8963b6','#d36c51','#49a6ba','#729447'];
export function StudentLocationAnalysis(){
 const {data,identity}=useApp();const [course,setCourse]=useState(''),[module,setModule]=useState('');
 if(!identity?.teacher)return null;
 const result=studentLocations(data,course,module),slices=[...result.locations,...(result.missing?[{label:'Location not recorded',count:result.missing}]:[])];
 let angle=0;const gradient=slices.map((slice,i)=>{const start=angle;angle+=slice.count/Math.max(1,result.total)*360;return `${colours[i%colours.length]} ${start}deg ${angle}deg`;}).join(',');
 return <details className="panel location-analysis section-gap"><summary className="pad"><strong>Student locations · class insights</strong><span className="muted"> · {result.total} active students</span></summary><div className="pad"><div className="toolbar"><label>Course<select value={course} onChange={e=>{setCourse(e.target.value);setModule('');}}><option value="">All courses</option>{activeCourses(data).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label>Module<select disabled={!course} value={module} onChange={e=>setModule(e.target.value)}><option value="">All modules</option>{activeModules(data).filter(b=>b.courseId===course).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label></div>{result.total?<div className="location-analysis-layout"><div className="location-pie" role="img" aria-label={'Student location distribution: '+slices.map(s=>`${s.label}: ${s.count}`).join(', ')} style={{background:`conic-gradient(${gradient})`}}/><div className="table-wrap"><table><thead><tr><th>Location</th><th>Students</th><th>Share</th></tr></thead><tbody>{slices.map((slice,i)=><tr key={slice.label}><td><span className="location-dot" style={{background:colours[i%colours.length]}}/>{slice.label}</td><td>{slice.count}</td><td>{Math.round(slice.count/result.total*100)}%</td></tr>)}</tbody></table></div></div>:<p>No active students match this selection.</p>}{result.locations.length>0&&<p className="location-insight"><strong>{result.locations[0].label}</strong> has the largest recorded group: {result.locations[0].count} students. {result.missing?result.missing+' students still need a hometown added.':'All selected students have a recorded hometown.'}</p>}<p className="form-note">Based on hometown / city in student records. Missing locations are shown separately. This analysis is visible only to the teacher.</p></div></details>;
}
