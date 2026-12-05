import { useEffect,useState } from 'react';
import { Pencil,Plus,Quote,Trash2 } from 'lucide-react';
import { useApp } from './store';
import { configured } from './firebase';
import { subscribeStudentFeedback } from './repository';
import { uid } from './domain';
import type { Row } from './domain';
import { studentFeedback,validateStudentFeedback } from './student-feedback';
import type { StudentFeedbackEntry } from './student-feedback';
import { Form,Modal,Panel } from './ui';
import './student-feedback.css';

function useFeedback(){
 const {data,demo}=useApp();const saved=data.settings.find(s=>s.id==='studentFeedback');
 const [live,setLive]=useState<Row|null|undefined>();
 useEffect(()=>{setLive(undefined);if(demo||!configured)return;return subscribeStudentFeedback(setLive,()=>setLive(undefined));},[demo]);
 return studentFeedback(demo||live===undefined?saved:live);
}
export function StudentFeedback(){
 const entries=useFeedback().filter(entry=>entry.published).slice(0,6);
 if(!entries.length)return null;
 return <section className="student-feedback-public section container" aria-labelledby="student-feedback-title"><div className="community-counts-heading"><div><span className="eyebrow">STUDENT VOICES · 学びの声</span><h2 id="student-feedback-title">Words from our learners.</h2></div></div><div className="student-feedback-grid">{entries.map(entry=><blockquote key={entry.id}><Quote size={20} aria-hidden="true"/><p className="preserve-lines">{entry.quote}</p><footer><strong>{entry.name}</strong>{entry.course&&<span>{entry.course}</span>}</footer></blockquote>)}</div></section>;
}
export function StudentFeedbackEditor(){
 const {data,save,notify}=useApp();const row=data.settings.find(s=>s.id==='studentFeedback');const entries=studentFeedback(row);
 const [editing,setEditing]=useState<StudentFeedbackEntry|null|undefined>(null);
 async function write(next:StudentFeedbackEntry[]){await save('settings',{...row,id:'studentFeedback',entries:next,updatedAt:new Date().toISOString()});}
 return <><Panel className="section-gap" title="Student feedback on the website" description="Add short learner quotes for the homepage and community page. Use the name or nickname you want to show publicly." action={<button className="button" onClick={()=>setEditing(undefined)}><Plus size={15}/>Add feedback</button>}>
  {entries.length?<div className="student-feedback-admin">{entries.map(entry=><div className="list-row" key={entry.id}><Quote size={18}/><div><strong>{entry.name}{entry.course?` · ${entry.course}`:''}</strong><small>{entry.quote.slice(0,110)}{entry.quote.length>110?'…':''} · {entry.published?'Visible':'Hidden'}</small></div><button className="icon-button" aria-label={`Edit feedback from ${entry.name}`} onClick={()=>setEditing(entry)}><Pencil size={16}/></button><button className="icon-button" aria-label={`Delete feedback from ${entry.name}`} onClick={()=>{if(!confirm(`Remove feedback from ${entry.name}?`))return;void write(entries.filter(item=>item.id!==entry.id)).then(()=>notify('Feedback removed from the website.')).catch(e=>notify((e as Error).message));}}><Trash2 size={16}/></button></div>)}</div>:<p className="pad muted">No student feedback has been added yet.</p>}
 </Panel>{editing!==null&&<Modal title={editing?'Edit student feedback':'Add student feedback'} onClose={()=>setEditing(null)}><Form initial={editing||{name:'',course:'',quote:'',published:true}} fields={[{name:'name',label:'Display name or nickname',required:true},{name:'course',label:'Course label (optional)'},{name:'quote',label:'Feedback',type:'textarea',required:true,wide:true,help:'Up to 2,000 characters. Paragraphs and spacing are preserved.'},{name:'published',label:'Show on website',type:'checkbox'}]} onCancel={()=>setEditing(null)} submit={editing?'Save feedback':'Add feedback'} onSave={async values=>{const entry=validateStudentFeedback(values,editing?.id||uid('FEEDBACK-'),editing?.createdAt);await write([entry,...entries.filter(item=>item.id!==entry.id)]);setEditing(null);notify('Student feedback saved.');}}/></Modal>}</>;
}
