import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useApp } from './store';
import { useAppearance,useSeason } from './SeasonTheme';
import { seasons } from './season-theme';
import { batchName,courseName,key,readable } from './domain';
import { noticeRead,noticeReceipt,studentNotices } from './weekly-learning';
import { overdueStudentFees } from './payment-reminder';
import { lkr } from './domain';
import { Modal } from './ui';
import './workspace-updates.css';

export function WorkspaceUpdates(){
 const {data,identity,studentId,readUpdates}=useApp();
 const appearance=useAppearance(),season=useSeason();
 const [open,setOpen]=useState(false);
 if(!identity?.verified||identity.teacher)return null;
 const uid=identity.uid;
 const overdue=overdueStudentFees(data,studentId);
 const paymentGroups=[...new Set(overdue.map(item=>item.fee.batchId))].map(batchId=>({batchId,remaining:overdue.filter(item=>item.fee.batchId===batchId).reduce((sum,item)=>sum+item.remaining,0)}));
 const notices=studentNotices(data,studentId)
  .filter(n=>!noticeRead(data,uid,n.row,n.kind))
  .map(({kind,row})=>{
   const courseId=row.courseId||data.batches.find(b=>b.id===row.batchId)?.courseId||'';
   const communityTitle=Array.isArray(row.notices)?row.notices[0]?.title:'';
   return {
    ...noticeReceipt(uid,kind,row,courseId),
    title:kind==='community'?communityTitle||'Community news':row.title||(kind==='session'?'Class schedule updated':'New announcement'),
    detail:kind==='community'?'From TD Nihongo HUB':kind==='session'?`${readable(row.date)} · ${row.time||''}${row.status==='cancelled'?' · Cancelled':''}`:kind==='lesson'?row.visibility==='public'?'New free lesson':'New lesson, recording or material':kind==='assignment'?row.kind==='form'?'New quiz':'New assignment':row.batchId?batchName(data,row.batchId):'Entire course',
    url:kind==='community'?'/student/community':kind==='assignment'?`/student/assignments?assignment=${encodeURIComponent(row.id)}`:kind==='lesson'&&row.visibility==='public'?'/free-lessons':`/student/course/${encodeURIComponent(courseId)}?${row.batchId?`batch=${encodeURIComponent(row.batchId)}`:'shared=1'}&tab=${kind==='session'?'schedule':kind==='announcement'?'announcements':'weeks'}${kind==='lesson'?'&lesson='+encodeURIComponent(row.id):''}`
   };
  });
 const themeVersion=appearance?.updatedAt?season+':'+appearance.updatedAt:'';
 const themeUnread=themeVersion&&!data.contentReads.some(r=>r.uid===uid&&r.kind==='theme'&&r.recordId==='appearance'&&r.version===themeVersion);
 const themeName=seasons.find(s=>s.id===season)?.name||season;
 const theme=themeUnread?[{id:key(uid,'theme','appearance'),uid,kind:'theme' as const,recordId:'appearance',version:themeVersion,courseId:'',batchId:'',title:`${themeName} theme is live`,detail:'The website appearance has been updated.',url:'/'}]:[];
 const entries=[...theme,...notices];
 const groups=[...new Set(entries.map(n=>n.courseId))];
 function markRead(rows:typeof entries){
  readUpdates(rows.map(({id,uid,kind,recordId,version,courseId,batchId})=>({id,uid,kind,recordId,version,courseId,batchId})));
 }
 const count=entries.length+paymentGroups.length;
 return <>
  <button className="icon-button workspace-update-button" type="button" aria-label={`Updates, ${count} unread or unpaid`} onClick={()=>setOpen(true)}><Bell size={18}/>{count>0&&<b className="module-count">{count}</b>}</button>
  {open&&<Modal title="Your updates" onClose={()=>setOpen(false)}><div className="pad workspace-updates">
   {count===0?<p>You’re up to date.</p>:<>
    {entries.length>0&&<button className="button small" onClick={()=>markRead(entries)}>Mark learning updates as read</button>}
    {paymentGroups.length>0&&<section><h3>Payment reminders</h3>{paymentGroups.map(group=><div className="list-row compact" key={group.batchId}><Link to="/student/payments" onClick={()=>setOpen(false)}><strong>{batchName(data,group.batchId)} · {lkr(group.remaining)} due</strong><small>The first two weeks have passed. Contact your teacher if you need more time. This reminder stays until payment is confirmed.</small></Link></div>)}</section>}
    {groups.map(id=><section key={id}><h3>{id?courseName(data,id):'Community & website'}</h3>{entries.filter(entry=>entry.courseId===id).map(entry=><div className="list-row compact" key={entry.kind+entry.recordId}><Link to={entry.url} onClick={()=>{markRead([entry]);setOpen(false);}}><strong>{entry.title}</strong><small>{entry.detail}</small></Link><button className="button small" onClick={()=>markRead([entry])}>Mark read</button></div>)}</section>)}
   </>}
  </div></Modal>}
 </>;
}
