import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell,ShieldAlert } from 'lucide-react';
import { useApp } from './store';
import { batchName,lkr,readable } from './domain';
import { feeBalance } from './domain';
import { overdueStudentFees } from './payment-reminder';
import { accessPolicy,policyDefaults,studentPolicyPlan } from './student-access-policy';
import { runAccessPolicy } from './repository';
import { Badge,Panel } from './ui';
import './student-access-policy.css';

export function StudentAccessAlerts(){
 const {data,studentId}=useApp();
 const overdue=overdueStudentFees(data,studentId);
 const stored=(data.studentAlerts||[]).filter(a=>a.studentId===studentId&&a.audience==='student'&&a.kind==='payment'&&a.state!=='resolved');
 const feeIds=new Set([...overdue.map(item=>item.fee.id),...stored.map(alert=>alert.feeId)]);
 const unpaid=data.feeMonths.filter(fee=>fee.studentId===studentId&&feeIds.has(fee.id)&&feeBalance(fee,data.payments).pending>0);
 const batches=[...new Set(unpaid.map(fee=>fee.batchId))];
 if(!batches.length)return null;
 return <section className="access-alerts" aria-label="Payment and class access alerts">{batches.map(batchId=>{
  const fees=unpaid.filter(fee=>fee.batchId===batchId),alerts=stored.filter(alert=>alert.batchId===batchId);
  const remaining=fees.reduce((sum,fee)=>sum+feeBalance(fee,data.payments).pending,0);
  const suspended=data.enrollments.some(e=>e.studentId===studentId&&e.batchId===batchId&&e.status==='suspended'&&e.autoPaymentSuspended);
  const twoWeeksPassed=fees.some(fee=>overdue.some(item=>item.fee.id===fee.id));
  const claimPending=fees.some(fee=>overdue.some(item=>item.fee.id===fee.id&&item.claimPending));
  const suspendOn=alerts.map(alert=>alert.suspendOn).filter(Boolean).sort()[0];
  return <div key={batchId} className={`access-alert ${suspended?'suspended':''}`} role="status"><ShieldAlert size={22}/><div><strong>{suspended?'Class access paused':'Payment reminder'} · {batchName(data,batchId)}</strong><p>{lkr(remaining)} is still due. {suspended?'Your teacher can review your payment and restore access.':twoWeeksPassed?'The first two weeks have passed. Please contact your teacher if you need more time to pay.':suspendOn?`Please settle before ${readable(suspendOn)}. Contact your teacher if you need more time after the first two weeks.`:'Please contact your teacher if you need more time to pay.'} {claimPending?'Your submitted payment is awaiting teacher review.':''}</p></div><Link className="button small" to="/student/payments">View payments</Link><Link className="button small" to="/contact">Contact teacher</Link></div>;
 })}</section>;
}

export function TeacherAccessAlerts({limit=5}:{limit?:number}){
 const {data,save,notify}=useApp();const rows=(data.studentAlerts||[]).filter(a=>a.state!=='resolved'&&['payment','absence'].includes(a.kind)&&!a.teacherHidden&&!data.students.find(s=>s.id===a.studentId)?.deleted).sort((a,b)=>Number(b.state==='suspended')-Number(a.state==='suspended')||String(b.createdAt).localeCompare(String(a.createdAt)));const [busy,setBusy]=useState('');
 if(!rows.length)return null;
 return <Panel title={`Student alerts (${rows.length})`} className="access-alerts" action={<Link className="text-link" to="/teacher/settings#student-access">Access settings</Link>}>{rows.slice(0,limit).map(a=><article className="access-alert" key={a.id}><Bell size={20}/><div><strong>{data.students.find(s=>s.id===a.studentId)?.fullName||a.studentId} · {batchName(data,a.batchId)}</strong><p>{a.kind==='absence'?'Absent for both of the last two completed teaching weeks. Attendance warning only; access is unchanged.':`${lkr(a.remaining)} outstanding · ${readable(a.month)} · ${a.state==='suspended'?'Automatically suspended':`Payment warning; pause starts ${readable(a.suspendOn)}`}`}</p><Link className="text-link" to={a.kind==='absence'?`/teacher/attendance?batch=${encodeURIComponent(a.batchId)}`:`/teacher/payments?student=${encodeURIComponent(a.studentId)}&month=${a.month}`}>Review {a.kind==='absence'?'attendance':'payments'}</Link></div><button className="button small" disabled={busy===a.id} onClick={async()=>{setBusy(a.id);try{await save('studentAlerts',{...a,teacherHidden:true,teacherReviewedAt:new Date().toISOString()});notify('Alert reviewed. Financial and attendance records are unchanged.');}catch(e){notify((e as Error).message);}finally{setBusy('');}}}>Mark reviewed</button></article>)}{rows.length>limit&&<p className="pad"><Link className="text-link" to="/teacher/settings#student-access">View all {rows.length} alerts</Link></p>}</Panel>;
}

export function StudentAccessSettings(){
 const {data,identity,save,notify,demo,batch,refresh}=useApp();const policy=accessPolicy(data),health=data.settings.find(s=>s.id==='accessAutomationHealth');const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function update(values:Record<string,unknown>){setBusy(true);setError('');try{await save('settings',{...policyDefaults,...policy,...values,id:'studentAccessPolicy',enabledAt:policy.enabledAt||new Date().toISOString()});notify('Student access policy saved.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function run(){setBusy(true);setError('');try{if(demo){const changes=studentPolicyPlan(data);if(changes.length)await batch(changes);}else{await runAccessPolicy(identity!.uid);await refresh();}notify('Payment and attendance checks completed.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const backgroundRecent=health?.lastBackgroundRunAt&&Date.now()-Date.parse(health.lastBackgroundRunAt)<3*86400000;
 return <section id="student-access" className="section-gap"><Panel title="Automatic student access checks" description="Payment protection with a warning first. Attendance is a teacher reminder only."><div className="pad"><div className="actions"><Badge tone={policy.enabled?'green':'neutral'}>{policy.enabled?'Enabled':'Not enabled'}</Badge><Badge>{backgroundRecent?'Background checker connected':'Workspace checks only'}</Badge></div><p><strong>Payments:</strong> after a fee becomes overdue, warn the student and allow seven full days before suspending that batch. Older overdue records also get a fresh warning period when first checked. Discounts and part payments use the saved monthly fee. Free classes are excluded.</p><p><strong>Attendance:</strong> alert you after two completed calendar weeks, Monday to Sunday, with scheduled classes all explicitly marked Absent. No automatic attendance suspension. Cancelled classes, blank registers and weeks without a scheduled class do not trigger a warning.</p><p>Only confirmed or teacher-recorded payments count. Clearing overdue fees restores only an automatic payment suspension. Manual suspensions stay in place. Payment and attendance history is retained.</p><div className="access-policy-controls"><label className="check-line"><input type="checkbox" checked={!!policy.paymentEnabled} disabled={busy} onChange={e=>void update({paymentEnabled:e.target.checked})}/>Automatic payment suspension · 7-day grace</label><label className="check-line"><input type="checkbox" checked={!!policy.attendanceEnabled} disabled={busy} onChange={e=>void update({attendanceEnabled:e.target.checked})}/>Teacher warning after two absent weeks</label></div>{!backgroundRecent&&<p className="notice-bar">Background checking isn’t connected yet. Automatic checks run while this teacher workspace is open. Connect the background checker to run checks when you are offline.</p>}<p className="form-note">Last workspace check: {health?.lastWorkspaceRunAt?new Date(health.lastWorkspaceRunAt).toLocaleString('en-GB',{timeZone:'Asia/Colombo'}):'Not run yet'}. Last background check: {health?.lastBackgroundRunAt?new Date(health.lastBackgroundRunAt).toLocaleString('en-GB',{timeZone:'Asia/Colombo'}):'Not run yet'}.{health?.remaining?` ${health.remaining} changes remain for the next check.`:''}</p><div className="actions"><button className="button primary" disabled={busy} onClick={()=>void update({enabled:!policy.enabled})}>{policy.enabled?'Pause automatic checks':'Enable agreed policy'}</button><button className="button" disabled={busy||!policy.enabled} onClick={()=>void run()}>{busy?'Checking…':'Check now'}</button></div><small>Pausing checks does not restore previously suspended enrolments. You can restore them from the student profile.</small>{error&&<p className="error" role="alert">{error}</p>}</div></Panel><TeacherAccessAlerts limit={1000}/></section>;
}
