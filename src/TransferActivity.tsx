import { copiedSyllabusGrid } from './syllabus-columns';
import { syllabusDependencyLessons } from './syllabus-resources';
import { useState } from 'react';
import { useApp } from './store';
import { assignmentAudienceFields } from './assignment-audience';
import { quizCopyPlan } from './quiz-transfer';
import { lessonCopyPlan,lessonCopyConflicts } from './lesson-copy';
import { prepareTransferDocuments } from './transfer-document-copies';
import { copyStoredDocument } from './document-storage';
import { transferPublicationPlan } from './transfer-publication';
import type { TransferRelease } from './transfer-publication';
import { parseSriLanka } from './assignment-scheduling';
import type { QuizDestination } from './quiz-transfer';
import { Modal, Form } from './ui';
import { uid } from './domain';
import type { Row } from './domain';
import './transfer-activity.css';

export function TransferActivity({row,table,onClose,sourceBatchId,syllabusRows}:{row:Row;table:'lessons'|'assignments';onClose:()=>void;sourceBatchId?:string;syllabusRows?:Row[]}){
 const {data,batch,readLessonNote,notify,moveActivity}=useApp();
 const [course,setCourse]=useState(row.courseId);
 const [mode,setMode]=useState<'copy'|'move'>('copy');
 const [release,setRelease]=useState<TransferRelease>('publish');
 const [releaseTime,setReleaseTime]=useState('');
 const [selected,setSelected]=useState<QuizDestination[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const toggle=(destination:QuizDestination)=>setSelected(previous=>previous.some(item=>item.courseId===destination.courseId&&item.batchId===destination.batchId)?previous.filter(item=>item.courseId!==destination.courseId||item.batchId!==destination.batchId):[...previous.filter(item=>item.courseId!==destination.courseId||!!item.batchId===!!destination.batchId),destination]);
 const roots=syllabusRows?syllabusRows.map((item,index)=>({...item,syllabusOrder:index+1})):[row];
 const multi=mode==='copy';
 return <Modal title={multi?(syllabusRows?'Transfer syllabus · '+roots.length+' topics':'Copy to courses and modules'):'Move draft to course / module'} onClose={()=>{if(!busy)onClose();}}>
  <div className="pad"><p>{multi?'Choose several destinations, then publish now or keep drafts. Quizzes and assignments can also be scheduled. Lesson copies include recordings, materials, saved notes and linked activities. Student attempts and feedback stay with the original.':'Move this unpublished draft to another class.'}</p>
   <label className="form-field">Action<select value={mode} onChange={e=>setMode(e.target.value as 'copy'|'move')}><option value="copy">Create copies</option>{!row.inSyllabus&&!row.published&&!row.practiceSeriesId&&!(table==='lessons'&&data.flashcardDecks?.some(d=>d.lessonId===row.id||d.id===row.id))&&<option value="move">Move this draft</option>}</select></label>
  </div>
  {multi?<form onSubmit={async event=>{event.preventDefault();setError('');setBusy(true);try{const conflicts=table==='lessons'?roots.flatMap(root=>lessonCopyConflicts(root,data,selected)):[];if(conflicts.length&&!confirm('This topic already exists in a selected destination. Do you want to create another copy?'))return;const note=table==='lessons'?await Promise.all(syllabusDependencyLessons(data,roots,sourceBatchId||row.batchId||'').filter(item=>item.hasManagedNotes).map(async item=>{const saved=await readLessonNote(item.id);if(!saved)throw Error('Saved topic notes could not be loaded.');return saved;})):null;const changes=table==='assignments'?quizCopyPlan(row,data,selected,()=>uid('ASN-')):lessonCopyPlan(row,data,note,selected,()=>uid('LES-'),()=>uid('ASN-'),sourceBatchId,undefined,conflicts.length>0,roots);const publication=transferPublicationPlan(changes,data,table,release,parseSriLanka(releaseTime),note);const fileCache=new Map<string,Blob>();const ready=await prepareTransferDocuments(publication,(url,scope)=>copyStoredDocument(url,scope,fileCache));await batch([...ready,...(syllabusRows?copiedSyllabusGrid(data,row.courseId,sourceBatchId||row.batchId||'',ready):[])]);notify(`${selected.length} ${table==='lessons'?'lesson':row.kind==='form'?'quiz':'assignment'} ${selected.length===1?'copy':'copies'} ${release==='draft'?'saved as drafts':release==='schedule'?'scheduled':'published'}.`);onClose();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
   <div className="form-body transfer-destinations"><label className="form-field">After copying<select value={release} onChange={event=>setRelease(event.target.value as TransferRelease)}><option value="publish">Publish now</option>{table==='assignments'&&<option value="schedule">Schedule release</option>}<option value="draft">Keep as drafts</option></select></label>{release==='schedule'&&<label className="form-field">Release date and time (Sri Lanka) *<input type="datetime-local" required value={releaseTime} onChange={event=>setReleaseTime(event.target.value)}/></label>}<p className="form-note">Copied quizzes and assignments start with no deadline. Linked activities that are drafts in the original stay drafts. Select “All course students” or one or more modules; originals stay in place.</p>
    {data.courses.filter(c=>c.active!==false).map(c=>{const modules=data.batches.filter(b=>b.courseId===c.id&&b.active);return <fieldset key={c.id} className="transfer-course"><legend>{c.title}</legend><label><input type="checkbox" checked={selected.some(item=>item.courseId===c.id&&!item.batchId)} onChange={()=>toggle({courseId:c.id,batchId:''})}/> All course students</label>{modules.map(b=><label key={b.id}><input type="checkbox" checked={selected.some(item=>item.courseId===c.id&&item.batchId===b.id)} onChange={()=>toggle({courseId:c.id,batchId:b.id})}/> {b.name}</label>)}</fieldset>;})}
    {error&&<div className="error" role="alert">{error}</div>}
   </div><div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||!selected.length}>{busy?'Creating…':`${release==='draft'?'Save':release==='schedule'?'Schedule':'Publish'} ${selected.length} ${selected.length===1?'copy':'copies'}`}</button></div>
  </form>:<><div className="pad"><label className="form-field">Destination course<select value={course} onChange={e=>setCourse(e.target.value)}>{data.courses.filter(c=>c.active!==false).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label></div>
   <Form key={course} fields={[{name:'batchId',label:'Destination module',type:'select',options:[{value:'',label:'Shared with all modules in this course'},...data.batches.filter(b=>b.courseId===course&&b.active).map(b=>({value:b.id,label:b.name}))]}]} initial={{batchId:''}} onCancel={onClose} submit={mode==='move'?'Move draft':'Create draft copy'} onSave={async values=>{
    const copy:Row={...row,courseId:course,...assignmentAudienceFields(values.batchId?[values.batchId]:[],!values.batchId),published:false,publicShare:false,createdAt:new Date().toISOString()};
    delete copy.practiceSeriesId;delete copy.practiceDate;delete copy.expectedQuestionCount;
    if(table==='assignments')copy.lessonId='';
    else{copy.quizIds=[];copy.homeworkIds=[];copy.quizId='';copy.quizState='coming_soon';copy.visibility='members';}
    await moveActivity(table,row,copy);notify('Draft moved to the selected course and module.');onClose();
   }}/>
  </>}
 </Modal>;
}
