import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useApp } from './store';
import { monthNow, readable } from './domain';
import { Panel } from './ui';
import { changeFormField,teachingSelectionFields } from './teaching-selection';

export function Reminders(){
 const {data,notify}=useApp();
 const [kind,setKind]=useState('class'),[studentId,setStudentId]=useState('');
 const [selection,setSelection]=useState<Record<string,any>>({courseId:'',batchId:'',lessonId:''});
 const [month,setMonth]=useState(monthNow()),[extra,setExtra]=useState('');
 const fields=teachingSelectionFields(data);
 const name=data.students.find(s=>s.id===studentId)?.fullName||'everyone';
 const course=data.courses.find(c=>c.id===selection.courseId),module=data.batches.find(b=>b.id===selection.batchId),lesson=data.lessons.find(l=>l.id===selection.lessonId);
 const group=module?[course?.title,module.name].filter(Boolean).join(' · '):course?.title||'our Japanese class';
 const body=kind==='class'?`A reminder about ${group}. Please check your TD Nihongo HUB student space for the class schedule and Zoom link.`:
  kind==='fees'?`A friendly reminder to check your ${readable(month)} fee status for ${group}. If you have already paid, please send your receipt through our usual WhatsApp conversation and submit the payment reference in your student portal.`:
  `Please check the assignments in your ${group} student space. Your next practice task or teacher feedback is ready for you.`;
 const message=`Hi ${name},\n\n${body}${lesson?'\n\nLesson: '+lesson.title:''}${extra?'\n\n'+extra:''}\n\nThank you,\nTD Nihongo HUB`;
 return <Panel title="A reminder, ready to send" description="Choose a course, then its module and lesson if needed. Copy the message and send it through WhatsApp." className="section-gap"><div className="pad">
  <div className="toolbar"><select aria-label="Reminder type" value={kind} onChange={e=>setKind(e.target.value)}><option value="class">Upcoming class</option><option value="fees">Fee follow-up</option><option value="homework">Homework / feedback</option></select><select aria-label="Reminder student" value={studentId} onChange={e=>setStudentId(e.target.value)}><option value="">Whole group</option>{data.students.map(s=><option value={s.id} key={s.id}>{s.fullName}</option>)}</select>{kind==='fees'&&<input type="month" aria-label="Reminder month" value={month} onChange={e=>setMonth(e.target.value)}/>}</div>
  <div className="form-grid">{fields.map(field=><label className="form-field" key={field.name}><span>{field.label}</span><select aria-label={'Reminder '+field.label.toLowerCase()} value={selection[field.name]} disabled={field.disabled?.(selection)} onChange={e=>setSelection(v=>changeFormField(fields,v,field.name,e.target.value))}>{(field.choices?.(selection)||field.options||[]).map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}</div>
  <label className="form-field">Add a personal note<textarea rows={2} value={extra} onChange={e=>setExtra(e.target.value)} placeholder="Optional class time, assignment name, or clarification…"/></label><div className="message-preview preserve-lines">{message}</div><button className="button" onClick={()=>void navigator.clipboard.writeText(message).then(()=>notify('Reminder copied. Send it in your WhatsApp conversation.')).catch(()=>notify('Clipboard access was blocked. Select and copy the message text above.'))}><Copy size={15}/>Copy message</button><p className="form-note">Messages are not sent automatically.</p>
 </div></Panel>;
}
