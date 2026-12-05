import { useEffect,useState } from 'react';
import { CalendarDays,Pencil,Plus,Trash2 } from 'lucide-react';
import { useApp } from './store';
import { configured } from './firebase';
import { subscribeExamCalendar } from './repository';
import { readable,today,uid } from './domain';
import type { Row } from './domain';
import { calendarExams,examCalendarRecord,nextJlptDate } from './exam-calendar';
import { Form,Modal,Panel } from './ui';

export function useExamCalendar(){
 const {data,demo}=useApp();const saved=data.settings.find(s=>s.id==='examCalendar');
 const [live,setLive]=useState<Row|null|undefined>();
 useEffect(()=>{setLive(undefined);if(demo||!configured)return;return subscribeExamCalendar(setLive,()=>setLive(undefined));},[demo]);
 return demo||live===undefined?saved:live||undefined;
}

export function ExamCalendarEditor(){
 const {data,identity,save,notify}=useApp();const row=useExamCalendar();
 const entries=calendarExams(row,data.courses);const [editing,setEditing]=useState<Row|null|undefined>(null);
 const [busy,setBusy]=useState('');
 if(!identity?.teacher)return null;
 return <><Panel className="section-gap exam-calendar-editor" title="Exam countdowns" description="Manage the centred countdown cards on the homepage, overviews and timetable. All dates use Sri Lanka time." action={<button className="button" onClick={()=>setEditing(undefined)}><Plus size={15}/>Add exam</button>}>
  <div className="pad"><p className="form-note">JLPT can move automatically to the next first Sunday in July or December. Dates after 2026 are expected until you confirm them with the local test organiser. Choose a fixed date to override the pattern.</p><p className="form-note">Existing course exam countdowns are listed here too. Editing or deleting a card changes its display, without editing the course itself.</p></div>
  {entries.map(exam=>{const date=exam.schedule==='jlpt'?nextJlptDate(today()):exam.examDate;return <div className="list-row" key={exam.id}><CalendarDays size={18}/><div><strong>{exam.title}</strong><small>{readable(date)} · {exam.schedule==='jlpt'?'Automatic JLPT cycle':'Fixed date'} · {exam.published===false?'Hidden':date<today()?'Past exam':'Visible'}</small></div><button className="button small" onClick={()=>setEditing(exam)}><Pencil size={14}/>Edit</button><button className="button small" disabled={!!busy} onClick={async()=>{if(!confirm(`Remove the ${exam.title} countdown?`))return;setBusy(exam.id);try{await save('settings',examCalendarRecord(row,{...exam,deleted:true}));notify('Exam countdown removed.');}catch(e){notify((e as Error).message);}finally{setBusy('');}}}><Trash2 size={14}/>Delete</button></div>;})}
  {!entries.length&&<p className="pad muted">No exam countdowns. Add an exam to display it.</p>}
 </Panel>{editing!==null&&<Modal title={editing?'Edit exam countdown':'Add exam countdown'} onClose={()=>setEditing(null)}><Form initial={editing||{title:'',schedule:'fixed',examDate:'',examQuote:'',published:true}} fields={[
  {name:'title',label:'Exam title',required:true,wide:true},
  {name:'schedule',label:'Date setting',type:'select',required:true,options:[{value:'fixed',label:'Choose an exam date'},{value:'jlpt',label:'Next JLPT · first Sunday in July / December'}]},
  {name:'examDate',label:'Exam date (Sri Lanka)',type:'date',required:true,visible:v=>v.schedule==='fixed'},
  {name:'examTime',label:'Exam start time (optional, Sri Lanka)',type:'time',help:'Without a time, the detailed countdown ends at midnight at the start of the exam date.'},
  {name:'examQuote',label:'Motivational quote',type:'textarea',wide:true,help:'Up to 280 characters. Sinhala and Japanese are supported.'},
  {name:'published',label:'Show countdown',type:'checkbox'},
 ]} submit="Save exam" onCancel={()=>setEditing(null)} onSave={async values=>{const exam={...editing,...values,id:editing?.id||uid('exam-')};await save('settings',examCalendarRecord(row,exam));setEditing(null);notify('Exam countdown saved.');}}/></Modal>}</>;
}
