import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from './store';
import { Modal,Form } from './ui';
import type { Row,Table } from './domain';
import { duplicateTopicPlan,topicAssignments } from './topic-duplication';
import { validate } from './domain';
import { validateAssignmentBatch,validateAssignmentLesson } from './assignment-audience';
import { sectionLabel } from './weekly-learning';
export function DuplicateTopic({lessons,sourceBatchId,onClose}:{lessons:Row[];sourceBatchId:string;onClose:()=>void}){
 const {data,batch,readLessonNote,notify}=useApp();
 const [course,setCourse]=useState(lessons[0].courseId);
 const [result,setResult]=useState<{courseId:string;batchId:string}|null>(null);
 const work=topicAssignments(data,lessons,sourceBatchId);
 const [busy,setBusy]=useState(false);
 if(result)return <Modal title="Topic duplicated" onClose={onClose}><div className="pad"><p>The new topic contains its recordings, notes, materials, assignments and {work.length} linked activities. Review the copy and publish it when ready.</p><Link className="button primary" to={'/teacher/modules/'+result.courseId+'?batch='+result.batchId} onClick={onClose}>Open copied topic’s module</Link></div></Modal>;
 return <Modal title={'Duplicate '+sectionLabel(lessons[0]).toLowerCase()+' with quizzes'} onClose={()=>{if(!busy)onClose();}}>
 <div className="pad"><p>{lessons.length} lesson records and {work.length} assignments / quizzes will be copied into the same topic in the destination module.</p><p>The copy starts as a draft. Choose its section number and review its questions before publishing. Deadlines are cleared so you can set dates for the new cohort.</p>
 <label className="form-field">Destination course<select disabled={busy} value={course} onChange={e=>setCourse(e.target.value)}>{data.courses.filter(c=>c.active!==false).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label></div>
 <Form key={course} initial={{batchId:'',number:lessons[0].weekNumber||1}} fields={[{name:'batchId',label:'Destination module / batch',type:'select',required:true,options:[{value:'',label:'Choose a module'},...data.batches.filter(b=>b.courseId===course&&b.active).map(b=>({value:b.id,label:b.name}))]},{name:'number',label:sectionLabel(lessons[0])+' number in the copy',type:'number',required:true,min:1,max:520}]}
 onCancel={()=>{if(!busy)onClose();}} submit="Duplicate complete topic" onSave={async values=>{
  setBusy(true);
  try{
   const notes=await Promise.all(lessons.filter(l=>l.hasManagedNotes).map(async l=>{const note=await readLessonNote(l.id);if(!note)throw Error('The notes for '+l.title+' could not be loaded.');return note;}));
   const plan=duplicateTopicPlan(data,lessons,notes,sourceBatchId,values.batchId,Number(values.number));
   await batch(plan);setResult({courseId:course,batchId:values.batchId});notify('Complete topic copied as a draft.');
  }finally{setBusy(false);}
 }}/>
 </Modal>;
}
export function PublishTopic({lessons,sourceBatchId,onClose}:{lessons:Row[];sourceBatchId:string;onClose:()=>void}){
 const {data,batch,readLessonNote,notify}=useApp();
 return <Modal title="Publish complete topic" onClose={onClose}><div className="pad"><p>Release the recordings, notes, materials and all linked quizzes in this topic to this module’s enrolled students.</p></div><Form fields={[]} onCancel={onClose} submit="Publish topic & activities" onSave={async()=>{
  const work=topicAssignments(data,lessons,sourceBatchId),changes:{table:Table;row:Row}[]=[];
  for(const l of lessons){
   const row:Row={...l,published:true};
   if(l.hasManagedNotes){const note=await readLessonNote(l.id);if(!note)throw Error('Notes could not be loaded.');row.notesPublished=!!note.body?.trim();row.notesReleaseAt=0;changes.push({table:'lessonNotes',row:{...note,published:row.notesPublished,releaseAt:0}});}
   changes.push({table:'lessons',row});
  }
  changes.push(...work.map(a=>({table:'assignments' as const,row:{...a,published:true,releaseAt:0}})));
  if(changes.length>190)throw Error('Publish smaller sections individually.');
  for(const change of changes){if(change.table==='assignments'){validate('assignments',change.row);validateAssignmentBatch(change.row,data);validateAssignmentLesson(change.row,data);}else if(change.table==='lessons')validate('lessons',change.row);}
  await batch(changes);notify('Topic and linked activities published.');onClose();
 }}/></Modal>;
}
