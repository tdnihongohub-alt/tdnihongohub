import { useState,type FormEvent } from 'react';
import type { Row } from './domain';
import { bulkLessonCopyPlan,bulkLessonMoveBlocker } from './bulk-lesson-actions';
import { isRecordingRemoved } from './recording-removal';
import { useApp } from './store';
import { Modal } from './ui';

export type BulkLessonAction='copy'|'move'|'delete';

export function BulkLessonDialog({action,lessons,sourceBatchId,onClose,onFinished}:{action:BulkLessonAction;lessons:Row[];sourceBatchId:string;onClose:()=>void;onFinished:()=>void}){
 const {data,batch,deleteLesson,moveActivity,readLessonNote,notify}=useApp();
 const [courseId,setCourseId]=useState(lessons[0]?.courseId||'');
 const [destinationBatchId,setDestinationBatchId]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const label=action==='copy'?'Copy selected as drafts':action==='move'?'Transfer selected drafts':'Delete selected lessons';
 async function submit(event:FormEvent){
  event.preventDefault();setBusy(true);setError('');let completed=0;
  try{
   if(action==='copy'){
    const notes=await Promise.all(lessons.filter(l=>l.hasManagedNotes).map(async l=>{const note=await readLessonNote(l.id);if(!note)throw Error(`Notes for ${l.title} could not be loaded.`);return note;}));
    await batch(bulkLessonCopyPlan(data,lessons,notes,sourceBatchId,destinationBatchId));
    notify(`${lessons.length} lessons copied as drafts. Review them in the destination module before publishing.`);
   }else if(action==='move'){
    if(!destinationBatchId)throw Error('Choose a destination module.');
    if(lessons.some(l=>l.batchId!==sourceBatchId))throw Error('Shared course lessons can be copied, but cannot be moved from one module.');
    const blocker=bulkLessonMoveBlocker(data,lessons);if(blocker)throw Error(blocker);
    const destination=data.batches.find(b=>b.id===destinationBatchId&&b.courseId===courseId&&b.active!==false);
    if(!destination||destinationBatchId===sourceBatchId)throw Error('Choose a different active module.');
    for(const lesson of lessons){
     const moved:Row={...lesson,courseId,batchId:destination.id,published:false,visibility:'members',quizId:'',quizState:'coming_soon'};
     delete moved.recordingHiddenInBatches;
     if(isRecordingRemoved(lesson,sourceBatchId)){moved.recordingUrl='';moved.recordingState='removed';}
     await moveActivity('lessons',lesson,moved);completed++;
    }
    notify(`${lessons.length} draft lessons transferred.`);
   }else{
    for(const lesson of lessons){await deleteLesson(lesson);completed++;}
    notify(`${lessons.length} lessons deleted. Linked assignments, submissions and class sessions were preserved.`);
   }
   onFinished();
  }catch(e){setError(`${completed?`${completed} of ${lessons.length} completed. `:''}${(e as Error).message}`);}finally{setBusy(false);}
 }
 return <Modal title={label} onClose={()=>{if(!busy)onClose();}}><form onSubmit={event=>void submit(event)}>
  <div className="form-body"><p className="form-note">{lessons.length} selected {lessons.length===1?'lesson':'lessons'}:</p><ul className="bulk-lesson-preview">{lessons.map(l=><li key={l.id}>{l.title}{l.weekNumber?` · ${l.sectionType||'week'} ${l.weekNumber}`:''}</li>)}</ul>
   {action==='delete'?<p className="notice-bar">This removes the selected lesson cards and their recordings from the site. Linked assignments, student submissions, marks and class sessions remain. Each lesson is retained in the teacher deletion history.</p>:<><p className="form-note">{action==='copy'?'Copies include linked quizzes, recordings, materials and saved notes. Copies are hidden drafts; original lessons stay in place.':'Only unpublished lessons without linked work or student progress can be moved.'}</p>
    <div className="form-grid"><label className="form-field">Destination course *<select required value={courseId} onChange={event=>{setCourseId(event.target.value);setDestinationBatchId('');}}>{data.courses.filter(c=>c.active!==false).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <label className="form-field">Destination module *<select required value={destinationBatchId} onChange={event=>setDestinationBatchId(event.target.value)}><option value="">Choose a module</option>{data.batches.filter(b=>b.courseId===courseId&&b.active!==false&&(action==='copy'||b.id!==sourceBatchId)).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label></div></>}
   {error&&<p role="alert" className="error">{error}</p>}
  </div><div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className={`button ${action==='delete'?'lesson-delete-button':'primary'}`} disabled={busy}>{busy?'Working…':label}</button></div>
 </form></Modal>;
}
