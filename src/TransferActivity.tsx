import { useState } from 'react';
import { useApp } from './store';
import { assignmentAudienceFields } from './assignment-audience';
import { quizCopyPlan } from './quiz-transfer';
import type { QuizDestination } from './quiz-transfer';
import { Modal, Form } from './ui';
import { uid } from './domain';
import type { Row } from './domain';
import './transfer-activity.css';

export function TransferActivity({row,table,onClose}:{row:Row;table:'lessons'|'assignments';onClose:()=>void}){
 const {data,batch,readLessonNote,notify,moveActivity}=useApp();
 const [course,setCourse]=useState(row.courseId);
 const [mode,setMode]=useState<'copy'|'move'>('copy');
 const [selected,setSelected]=useState<QuizDestination[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const toggle=(destination:QuizDestination)=>setSelected(previous=>previous.some(item=>item.courseId===destination.courseId&&item.batchId===destination.batchId)?previous.filter(item=>item.courseId!==destination.courseId||item.batchId!==destination.batchId):[...previous.filter(item=>item.courseId!==destination.courseId||!!item.batchId===!!destination.batchId),destination]);
 const multi=table==='assignments'&&mode==='copy';
 return <Modal title={table==='assignments'?'Copy to courses and modules':'Transfer to course / module'} onClose={onClose}>
  <div className="pad"><p>{multi?'Choose several destinations. Each gets its own draft quiz or assignment, ready for you to review and publish. Existing attempts and feedback stay in the original.':'Create a draft copy for another class. Previous attempts and feedback stay with the original activity.'}</p>
   <label className="form-field">Action<select value={mode} onChange={e=>setMode(e.target.value as 'copy'|'move')}><option value="copy">Create draft copies</option>{!row.published&&!row.practiceSeriesId&&<option value="move">Move this draft</option>}</select></label>
  </div>
  {multi?<form onSubmit={async event=>{event.preventDefault();setError('');setBusy(true);try{const changes=quizCopyPlan(row,data,selected,()=>uid('ASN-'));await batch(changes);notify(`${changes.length} draft ${row.kind==='form'?'quiz':'assignment'} ${changes.length===1?'copy':'copies'} created. Review and publish each destination.`);onClose();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
   <div className="form-body transfer-destinations"><p className="form-note">Select “All course students” for a course-wide copy, or choose one or more modules. You can select destinations in different courses.</p>
    {data.courses.filter(c=>c.active!==false).map(c=>{const modules=data.batches.filter(b=>b.courseId===c.id&&b.active);return <fieldset key={c.id} className="transfer-course"><legend>{c.title}</legend><label><input type="checkbox" checked={selected.some(item=>item.courseId===c.id&&!item.batchId)} onChange={()=>toggle({courseId:c.id,batchId:''})}/> All course students</label>{modules.map(b=><label key={b.id}><input type="checkbox" checked={selected.some(item=>item.courseId===c.id&&item.batchId===b.id)} onChange={()=>toggle({courseId:c.id,batchId:b.id})}/> {b.name}</label>)}</fieldset>;})}
    {error&&<div className="error" role="alert">{error}</div>}
   </div><div className="form-footer"><button type="button" className="button" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||!selected.length}>{busy?'Creating…':`Create ${selected.length} draft ${selected.length===1?'copy':'copies'}`}</button></div>
  </form>:<><div className="pad"><label className="form-field">Destination course<select value={course} onChange={e=>setCourse(e.target.value)}>{data.courses.filter(c=>c.active!==false).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label></div>
   <Form key={course} fields={[{name:'batchId',label:'Destination module',type:'select',options:[{value:'',label:'Shared with all modules in this course'},...data.batches.filter(b=>b.courseId===course&&b.active).map(b=>({value:b.id,label:b.name}))]}]} initial={{batchId:''}} onCancel={onClose} submit={mode==='move'?'Move draft':'Create draft copy'} onSave={async values=>{
    const id=mode==='move'?row.id:uid(table==='lessons'?'LES-':'ASN-');
    const copy:Row={...row,id,courseId:course,...assignmentAudienceFields(values.batchId?[values.batchId]:[],!values.batchId),published:false,publicShare:false,createdAt:new Date().toISOString()};
    delete copy.practiceSeriesId;delete copy.practiceDate;delete copy.expectedQuestionCount;
    if(mode==='move'){
     if(table==='assignments')copy.lessonId='';
     else{copy.quizId='';copy.quizState='coming_soon';copy.visibility=values.batchId?'members':copy.visibility;}
     await moveActivity(table,row,copy);notify('Draft moved to the selected course and module.');onClose();return;
    }
    const changes:{table:typeof table|'lessonNotes';row:Row}[]=[];
    if(table==='assignments')copy.lessonId='';
    else{
     copy.quizState='coming_soon';copy.quizId='';copy.visibility=values.batchId?'members':copy.visibility;
     if(row.hasManagedNotes){const note=await readLessonNote(row.id);if(!note)throw Error('Saved notes could not be loaded.');changes.push({table:'lessonNotes',row:{...note,id,published:false,releaseAt:0}});copy.notesPublished=false;copy.notesReleaseAt=0;}
    }
    changes.push({table,row:copy});await batch(changes);
    notify('Draft copy created in the selected course and module.');onClose();
   }}/>
  </>}
 </Modal>;
}
