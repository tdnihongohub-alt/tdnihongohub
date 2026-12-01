import { useState } from 'react';
import { useApp } from './store';
import { assignmentAudienceFields } from './assignment-audience';
import { quizCopyPlan } from './quiz-transfer';
import { lessonCopyPlan } from './lesson-copy';
import { prepareTransferDocuments } from './transfer-document-copies';
import { copyStoredDocument } from './document-storage';
import type { QuizDestination } from './quiz-transfer';
import { Modal, Form } from './ui';
import { uid } from './domain';
import type { Row } from './domain';
import './transfer-activity.css';

export function TransferActivity({row,table,onClose,sourceBatchId}:{row:Row;table:'lessons'|'assignments';onClose:()=>void;sourceBatchId?:string}){
 const {data,batch,readLessonNote,notify,moveActivity}=useApp();
 const [course,setCourse]=useState(row.courseId);
 const [mode,setMode]=useState<'copy'|'move'>('copy');
 const [selected,setSelected]=useState<QuizDestination[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const toggle=(destination:QuizDestination)=>setSelected(previous=>previous.some(item=>item.courseId===destination.courseId&&item.batchId===destination.batchId)?previous.filter(item=>item.courseId!==destination.courseId||item.batchId!==destination.batchId):[...previous.filter(item=>item.courseId!==destination.courseId||!!item.batchId===!!destination.batchId),destination]);
 const multi=mode==='copy';
 return <Modal title={multi?'Copy to courses and modules':'Move draft to course / module'} onClose={()=>{if(!busy)onClose();}}>
  <div className="pad"><p>{multi?'Choose several destinations. Each gets its own hidden draft. Lessons include their recordings, materials, saved notes and linked activities. Student attempts and feedback stay with the original.':'Move this unpublished draft to another class.'}</p>
   <label className="form-field">Action<select value={mode} onChange={e=>setMode(e.target.value as 'copy'|'move')}><option value="copy">Create draft copies</option>{!row.published&&!row.practiceSeriesId&&<option value="move">Move this draft</option>}</select></label>
  </div>
  {multi?<form onSubmit={async event=>{event.preventDefault();setError('');setBusy(true);try{const note=table==='lessons'&&row.hasManagedNotes?await readLessonNote(row.id):null;const changes=table==='assignments'?quizCopyPlan(row,data,selected,()=>uid('ASN-')):lessonCopyPlan(row,data,note,selected,()=>uid('LES-'),()=>uid('ASN-'),sourceBatchId);const fileCache=new Map<string,Blob>();const ready=await prepareTransferDocuments(changes,(url,scope)=>copyStoredDocument(url,scope,fileCache));await batch(ready);notify(`${selected.length} draft ${table==='lessons'?'lesson':row.kind==='form'?'quiz':'assignment'} ${selected.length===1?'copy':'copies'} created. Review and publish each destination.`);onClose();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
   <div className="form-body transfer-destinations"><p className="form-note">Select “All course students” for a course-wide copy, or choose one or more modules. You can select destinations in different courses. Originals stay in place.</p>
    {data.courses.filter(c=>c.active!==false).map(c=>{const modules=data.batches.filter(b=>b.courseId===c.id&&b.active);return <fieldset key={c.id} className="transfer-course"><legend>{c.title}</legend><label><input type="checkbox" checked={selected.some(item=>item.courseId===c.id&&!item.batchId)} onChange={()=>toggle({courseId:c.id,batchId:''})}/> All course students</label>{modules.map(b=><label key={b.id}><input type="checkbox" checked={selected.some(item=>item.courseId===c.id&&item.batchId===b.id)} onChange={()=>toggle({courseId:c.id,batchId:b.id})}/> {b.name}</label>)}</fieldset>;})}
    {error&&<div className="error" role="alert">{error}</div>}
   </div><div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||!selected.length}>{busy?'Creating…':`Create ${selected.length} draft ${selected.length===1?'copy':'copies'}`}</button></div>
  </form>:<><div className="pad"><label className="form-field">Destination course<select value={course} onChange={e=>setCourse(e.target.value)}>{data.courses.filter(c=>c.active!==false).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label></div>
   <Form key={course} fields={[{name:'batchId',label:'Destination module',type:'select',options:[{value:'',label:'Shared with all modules in this course'},...data.batches.filter(b=>b.courseId===course&&b.active).map(b=>({value:b.id,label:b.name}))]}]} initial={{batchId:''}} onCancel={onClose} submit={mode==='move'?'Move draft':'Create draft copy'} onSave={async values=>{
    const copy:Row={...row,courseId:course,...assignmentAudienceFields(values.batchId?[values.batchId]:[],!values.batchId),published:false,publicShare:false,createdAt:new Date().toISOString()};
    delete copy.practiceSeriesId;delete copy.practiceDate;delete copy.expectedQuestionCount;
    if(table==='assignments')copy.lessonId='';
    else{copy.quizId='';copy.quizState='coming_soon';copy.visibility='members';}
    await moveActivity(table,row,copy);notify('Draft moved to the selected course and module.');onClose();
   }}/>
  </>}
 </Modal>;
}
