import { activeModules } from './active-teaching';
import { modulePerformance } from './module-performance';
import { currentModuleMember } from './student-roster';
import type { Data,Row,Table } from './domain';

export const medalForRank=(rank:number)=>rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':'🏅';
export function moduleRanking(data:Data,batchId:string,now=Date.now()){
 const module=activeModules(data).find(m=>m.id===batchId);if(!module)return [];
 const records=data.students.filter(s=>currentModuleMember(data,s.id,module)).map(student=>({student,performance:modulePerformance(data,student.id,batchId,now)})).filter(row=>row.performance?.hasEvidence&&row.performance.percent>0).sort((a,b)=>b.performance!.percent-a.performance!.percent||a.student.id.localeCompare(b.student.id));
 let rank=0,last=-1;return records.map((row,index)=>{if(row.performance!.percent!==last)rank=index+1;last=row.performance!.percent;return {...row,rank,medal:medalForRank(rank)};});
}
export function performanceRankingChanges(data:Data,now=Date.now()):{table:Table;row:Row}[]{
 const changes:{table:Table;row:Row}[]=[],active=new Set<string>();
 const asOf=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
 for(const module of activeModules(data)){
  const ranking=moduleRanking(data,module.id,now);
  for(const item of ranking){
   const id='performance-'+item.student.id+'_'+module.id;active.add(id);
   const previous=data.studentAlerts.find(a=>a.id===id);
   const row:Row={id,studentId:item.student.id,courseId:module.courseId,batchId:module.id,kind:'performance',audience:'student',state:'active',rank:item.rank,participants:ranking.length,percent:item.performance!.percent,band:item.performance!.band,asOf};
   if(!previous||Object.keys(row).some(k=>previous[k]!==row[k]))changes.push({table:'studentAlerts',row:{...row,updatedAt:new Date(now).toISOString()}});
  }
 }
 for(const old of data.studentAlerts.filter(a=>a.kind==='performance'&&a.state==='active'&&!active.has(a.id)))changes.push({table:'studentAlerts',row:{...old,state:'resolved',rank:0,asOf,updatedAt:new Date(now).toISOString()}});
 return changes;
}
