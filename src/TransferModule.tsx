import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Row } from './domain';
import { deletionBlocker } from './course-module-deletion';
import { copyModulePlan,moduleTeachingContent } from './module-transfer';
import { useApp } from './store';
import { Modal } from './ui';

export function TransferModule({module,onClose}:{module:Row;onClose:()=>void}){
 const {data,batch,save,readLessonNote,notify}=useApp();
 const [courseId,setCourseId]=useState('');
 const [name,setName]=useState(module.name);
 const [mode,setMode]=useState<'copy'|'move'>('copy');
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState('');
 const content=moduleTeachingContent(data,module);
 if(result)return <Modal title="Module transferred" onClose={onClose}><div className="pad"><p>{mode==='copy'?'The new module is saved as inactive with draft lessons and quizzes. Activate it after you review the content. The original module and student records remain in place.':'The empty module is now attached to the selected course.'}</p><Link className="button primary" to={`/teacher/classes?view=batches&edit=${encodeURIComponent(result)}`} onClick={onClose}>Review module</Link></div></Modal>;
 return <Modal title="Transfer whole module" onClose={onClose}><form onSubmit={async event=>{
  event.preventDefault();setError('');setBusy(true);
  try{
   if(!courseId||courseId===module.courseId)throw Error('Choose a different active course.');
   if(mode==='move'){
    if(deletionBlocker(data,'batches',module))throw Error('This module has linked teaching or student records. Copy it instead to preserve them.');
    await save('batches',{...module,courseId});setResult(module.id);notify('Empty module moved to the selected course.');
   }else{
    const notes=await Promise.all(content.lessons.filter(l=>l.hasManagedNotes).map(async l=>{const note=await readLessonNote(l.id);if(!note)throw Error('Notes for '+l.title+' could not be loaded.');return note;}));
    const plan=copyModulePlan(data,module,courseId,name,notes);
    await batch(plan);setResult(plan[0].row.id);notify('Module teaching content copied as a draft.');
   }
  }catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }}><div className="form-body"><p className="form-note">Copy this module’s {content.lessons.length} lessons and {content.assignments.length} assignments or quizzes to another course. The copy is inactive and unpublished until you review it. Timetable sessions, enrolments, attendance and payments stay with the original course.</p>
  <div className="form-grid"><label className="form-field">Action<select value={mode} onChange={e=>setMode(e.target.value as 'copy'|'move')}><option value="copy">Copy teaching content as draft</option><option value="move">Move empty module</option></select></label>
  <label className="form-field">Destination course *<select required value={courseId} onChange={e=>setCourseId(e.target.value)}><option value="">Choose a course</option>{data.courses.filter(c=>c.active!==false&&c.id!==module.courseId).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
  {mode==='copy'&&<label className="form-field">New module name *<input required value={name} onChange={e=>setName(e.target.value)}/></label>}</div>{error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy}>{busy?'Transferring…':mode==='copy'?'Create draft copy':'Move empty module'}</button></div></form></Modal>;
}
