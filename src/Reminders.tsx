import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useApp } from './store';
import { monthNow } from './domain';
import { Panel } from './ui';
import { changeFormField,teachingSelectionFields } from './teaching-selection';
import { reminderMessage } from './reminder-message';
import type { ReminderKind, ReminderLanguage } from './reminder-message';

export function Reminders(){
 const {data,notify}=useApp();
 const [kind,setKind]=useState<ReminderKind>('class'),[studentId,setStudentId]=useState('');
 const [language,setLanguage]=useState<ReminderLanguage>('en');
 const [selection,setSelection]=useState<Record<string,any>>({courseId:'',batchId:'',lessonId:''});
 const [month,setMonth]=useState(monthNow()),[extra,setExtra]=useState('');
 const fields=teachingSelectionFields(data);
 const name=data.students.find(s=>s.id===studentId)?.fullName;
 const course=data.courses.find(c=>c.id===selection.courseId),module=data.batches.find(b=>b.id===selection.batchId),lesson=data.lessons.find(l=>l.id===selection.lessonId);
 const group=module?[course?.title,module.name].filter(Boolean).join(' · '):course?.title;
 const message=reminderMessage({language,kind,name,group,month,lesson:lesson?.title,extra});
 return <Panel title="A reminder, ready to send" description="Choose a course, then its module and lesson if needed. Copy the message and send it through WhatsApp." className="section-gap"><div className="pad">
  <div className="toolbar"><select aria-label="Reminder language" value={language} onChange={e=>setLanguage(e.target.value as ReminderLanguage)}><option value="en">English message</option><option value="si">සිංහල පණිවිඩය</option></select><select aria-label="Reminder type" value={kind} onChange={e=>setKind(e.target.value as ReminderKind)}><option value="class">Upcoming class</option><option value="fees">Fee follow-up</option><option value="homework">Homework / feedback</option></select><select aria-label="Reminder student" value={studentId} onChange={e=>setStudentId(e.target.value)}><option value="">Whole group</option>{data.students.filter(s=>!s.deleted).map(s=><option value={s.id} key={s.id}>{s.fullName}</option>)}</select>{kind==='fees'&&<input type="month" aria-label="Reminder month" value={month} onChange={e=>setMonth(e.target.value)}/>}</div>
  <div className="form-grid">{fields.map(field=><label className="form-field" key={field.name}><span>{field.label}</span><select aria-label={'Reminder '+field.label.toLowerCase()} value={selection[field.name]} disabled={field.disabled?.(selection)} onChange={e=>setSelection(v=>changeFormField(fields,v,field.name,e.target.value))}>{(field.choices?.(selection)||field.options||[]).map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}</div>
  <label className="form-field">Add a personal note<textarea rows={2} value={extra} onChange={e=>setExtra(e.target.value)} placeholder="Optional class time, assignment name, or clarification…"/></label><div className="message-preview preserve-lines" lang={language}>{message}</div><button className="button" onClick={()=>void navigator.clipboard.writeText(message).then(()=>notify('Reminder copied. Send it in your WhatsApp conversation.')).catch(()=>notify('Clipboard access was blocked. Select and copy the message text above.'))}><Copy size={15}/>Copy message</button><p className="form-note">Messages are not sent automatically.</p>
 </div></Panel>;
}
