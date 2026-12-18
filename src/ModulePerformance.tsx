import { Modal } from './ModalWindow';
import type { Row } from './domain';
import { useEffect,useState } from 'react';
import { Sparkles,Trophy } from 'lucide-react';
import { bandName } from './module-performance';
import type { ModulePerformance,PerformanceBand } from './module-performance';
import './module-performance.css';

export function PerformanceBadge({band,compact=false}:{band:PerformanceBand;compact?:boolean}){
 return <span className={`performance-badge performance-band-${band}${compact?' compact':''}`} aria-label={`Badge ${band}: ${bandName[band]}`}><Trophy size={compact?14:18}/><strong>{band}</strong>{!compact&&<span>{bandName[band]}</span>}</span>;
}

export function ModuleStatusCard({record}:{record:ModulePerformance|null}){
 const earned=!!record?.hasEvidence;
 const status=earned?`${record.band} · ${bandName[record.band]}`:record?'Ready to begin':'Profile pending';
 return <div className={`module-status-card${earned?` module-status-${record.band}`:''}`} aria-label={`Current module status: ${status}`}>
  <span className="module-status-trophy" aria-hidden="true"><Trophy size={22}/></span>
  <span className="module-status-copy"><small>YOUR CURRENT STATUS</small><strong>{earned?<><span className="module-status-grade">{record.band}</span><span>{bandName[record.band]}</span></>:status}</strong><span>{earned?`${record.percent}% performance · ${record.nextBand?`${record.pointsToNext} points to ${record.nextBand}`:'highest badge reached'}`:record?'Your trophy starts with your first activity.':'Link your student profile to track your badge.'}</span></span>
 </div>;
}

export function ModulePerformanceSummary({record,title,celebrate=false,compact=false,completed=0,total=0,ranking}:{record:ModulePerformance;title?:string;celebrate?:boolean;compact?:boolean;completed?:number;total?:number;ranking?:Row}){
 const [message,setMessage]=useState(''),[expanded,setExpanded]=useState(false);

 useEffect(()=>{
  if(!celebrate||!record.hasEvidence)return;
  const key=`td-module-badge:${record.studentId}:${record.moduleId}`;
  try{
   const previous=localStorage.getItem(key) as PerformanceBand|null;
   const order:PerformanceBand[]=['I','S','C','B','A'];
   if(previous!==record.band){
    if(record.band!=='I'&&(!previous||order.indexOf(record.band)>order.indexOf(previous)))setMessage(`🎉 Congratulations! You earned the ${record.band} badge in this module. Keep going!`);
    else if(record.band==='I')setMessage('🌱 A new start is always possible. Review a lesson, try the homework again, and keep moving.');
    else setMessage('🌱 New work can change your badge. Your next step is ready whenever you are.');
    localStorage.setItem(key,record.band);
   }
  }catch{/* The current badge still displays when device storage is unavailable. */}
 },[celebrate,record.studentId,record.moduleId,record.band,record.hasEvidence]);
 useEffect(()=>{if(!celebrate||!ranking?.rank)return;const key='td-module-place:'+record.studentId+':'+record.moduleId;try{const previous=Number(localStorage.getItem(key)||0);if(ranking.rank<=3&&(!previous||ranking.rank<previous))setMessage('🎉 '+['🥇','🥈','🥉'][ranking.rank-1]+' You earned place '+ranking.rank+' in this module. Keep growing, one step at a time!');localStorage.setItem(key,String(ranking.rank));}catch{}},[celebrate,record.studentId,record.moduleId,ranking?.rank]);
 const content=<section className="module-performance" aria-label="Module performance"><div className="module-performance-top"><div><span className="eyebrow">YOUR MODULE JOURNEY · 一歩ずつ</span><h2>{title||'Your module badge'}</h2><p>{record.hasEvidence?'Lessons, attendance, homework and quiz results shape this badge.':'Your badge will start when learning activities are available.'}</p></div><PerformanceBadge band={record.band}/></div><div className="module-performance-meter"><strong>{record.percent}%</strong><div><progress aria-label="Module badge progress" value={record.percent} max={100}/><small>{record.nextBand?`${record.pointsToNext} more percentage points to badge ${record.nextBand}`:'A badge earned · keep your momentum'}</small></div></div>{message&&<p className="module-performance-message" role="status"><Sparkles size={17}/>{message}</p>}<div className="module-performance-breakdown">{record.sections.map(part=><div key={part.key}><span>{part.label}</span><strong>{part.percent}%</strong><progress aria-label={`${part.label} progress`} value={part.percent} max={100}/><small>{part.detail}</small></div>)}</div><p className="module-performance-method">Available areas count equally. Quiz answers use their actual mark when graded; submitted quizzes awaiting review receive participation credit. Badge levels: A 75%+, B 65%+, C 55%+, S 45%+, I below 45%.</p></section>;
 if(!compact)return content;
 return <div className="module-progress-compact"><button type="button" className="button progress-passport" onClick={()=>setExpanded(true)}><PerformanceBadge band={record.band} compact/><span>View my progress · {record.percent}%</span>{ranking&&ranking.rank>0&&<strong>{ranking.rank<=3?['🥇','🥈','🥉'][ranking.rank-1]:'🏅'} #{ranking.rank}</strong>}</button><span className="muted">{completed} / {total} tasks complete</span>{message&&<small role="status">{message}</small>}{expanded&&<Modal title="My progress passport" onClose={()=>setExpanded(false)}><div className="pad">{ranking&&ranking.rank>0&&<p className="rank-celebration">{ranking.rank<=3?['🥇','🥈','🥉'][ranking.rank-1]:'🏅'} Your place: {ranking.rank} of {ranking.participants} · Updated {ranking.asOf}<br/><small>Your performance badge updates with your work. Class places are recalculated daily and when your teacher checks progress.</small></p>}{content}<p>{completed} of {total} learning tasks complete. Quiz ticks record practice; submitted answers determine quiz results.</p></div></Modal>}</div>;
}
