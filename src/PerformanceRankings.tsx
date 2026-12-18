import { saveRankSnapshots } from './repository';
import type { Row } from './domain';
import { useEffect,useRef,useState } from 'react';
import { useApp } from './store';
import { activeModules } from './active-teaching';
import { moduleRanking,performanceRankingChanges } from './performance-rankings';
import { PerformanceBadge } from './ModulePerformance';
import './learning-experience.css';

export function PerformanceRankingSync(){
 const {data,identity,loading,batch,notify,demo}=useApp();const shadow=useRef(new Map<string,Row>());const busy=useRef(false),failed=useRef(false);const [tick,setTick]=useState(0);
 useEffect(()=>{const timer=setInterval(()=>{failed.current=false;setTick(n=>n+1);},15*60*1000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{
  if(!identity?.teacher||loading||busy.current||failed.current)return;
  const alerts=new Map(data.studentAlerts.map(a=>[a.id,a]));for(const [id,row] of shadow.current){const live=alerts.get(id);if(live&&String(live.updatedAt||'')>=String(row.updatedAt||''))shadow.current.delete(id);else alerts.set(id,row);}
  const changes=performanceRankingChanges({...data,studentAlerts:[...alerts.values()]});if(!changes.length)return;
  busy.current=true;
  void (demo?batch(changes):saveRankSnapshots(changes.map(c=>c.row))).then(()=>{for(const change of changes)shadow.current.set(change.row.id,change.row);}).catch(()=>{failed.current=true;notify('Class places could not sync. Your source learning records are unchanged.');}).finally(()=>{busy.current=false;if(!failed.current)setTick(n=>n+1);});
 },[data,identity?.uid,identity?.teacher,loading,tick,demo]);
 return null;
}
export function PerformanceRankings({batchId}:{batchId?:string}){
 const {data,identity}=useApp();const modules=activeModules(data);const [selected,setSelected]=useState(batchId||modules[0]?.id||''),[limit,setLimit]=useState('3');
 if(!identity?.teacher)return null;
 const chosen=batchId||selected,rows=moduleRanking(data,chosen),shown=rows.filter(row=>limit==='all'||row.rank<=Number(limit));
 return <details className="panel ranking-panel section-gap"><summary className="pad"><strong>🏆 Module performance podium</strong><span className="muted"> · daily places & badges</span></summary><div className="pad"><div className="toolbar">{!batchId&&<label>Module<select aria-label="Ranking module" value={selected} onChange={e=>setSelected(e.target.value)}>{modules.map(m=><option key={m.id} value={m.id}>{m.name} · {data.courses.find(c=>c.id===m.courseId)?.title}</option>)}</select></label>}<label>Show<select aria-label="Number of medal places" value={limit} onChange={e=>setLimit(e.target.value)}><option value="1">1st place</option><option value="2">Top 2 places</option><option value="3">Top 3 places</option><option value="all">All students with progress</option></select></label></div><p className="form-note">Places follow overall module performance, with equal scores sharing a place. Lesson ticks, attendance, homework and actual quiz marks shape the score. Students receive only their own place.</p>{shown.length?<div className="table-wrap"><table><thead><tr><th>Place</th><th>Student</th><th>Performance</th><th>Badge</th></tr></thead><tbody>{shown.map(row=><tr key={row.student.id}><td><strong className="rank-medal">{row.medal} {row.rank}</strong></td><td>{row.student.fullName}</td><td>{row.performance!.percent}%<progress value={row.performance!.percent} max={100}/></td><td><PerformanceBadge band={row.performance!.band} compact/></td></tr>)}</tbody></table></div>:<p>No recorded progress yet. The first completed work starts the podium.</p>}</div></details>;
}
