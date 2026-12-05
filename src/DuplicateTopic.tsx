import { validateCards,flashcardMetadata } from './flashcards';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from './store';
import { Modal,Form } from './ui';
import type { Row,Table } from './domain';
import { duplicateTopicPlan,topicAssignments,topicDuplicateConflict } from './topic-duplication';
import { validate } from './domain';
import { validateAssignmentBatch,validateAssignmentLesson } from './assignment-audience';
import { sectionLabel } from './weekly-learning';
export function DuplicateTopic({lessons,sourceBatchId,onClose}:{lessons:Row[];sourceBatchId:string;onClose:()=>void}){
 const {data,batch,readLessonNote,notify}=useApp();
 const [course,setCourse]=useState(lessons[0].courseId);
 const [destination,setDestination]=useState('');
 const [number,setNumber]=useState(Number(lessons[0].weekNumber)||1);
 const [confirmed,setConfirmed]=useState(false);
 const [error,setError]=useState('');
 const [result,setResult]=useState<{courseId:string;batchId:string}|null>(null);
 const work=topicAssignments(data,lessons,sourceBatchId);
 const [busy,setBusy]=useState(false);
 const conflict=topicDuplicateConflict(data,lessons,destination,number);
 const section=sectionLabel(lessons[0]).toLowerCase();
 if(result)return <Modal title="Topic duplicated" onClose={onClose}><div className="pad"><p>The new topic contains its recordings, notes, materials, assignments and {work.length} linked activities. Review the copy and publish it when ready.</p><Link className="button primary" to={'/teacher/modules/'+result.courseId+'?batch='+result.batchId} onClick={onClose}>Open copied topic’s module</Link></div></Modal>;
 return <Modal title={'Duplicate '+section+' with quizzes'} onClose={()=>{if(!busy)onClose();}}>
 <form onSubmit={async e=>{e.preventDefault();if(busy)return;setError('');if(!confirmed){setError('Confirm the copy before continuing.');return;}if(conflict.same.length){setError('This category already exists in the destination module.');return;}setBusy(true);try{
   const notes=await Promise.all(lessons.filter(l=>l.hasManagedNotes).map(async l=>{const note=await readLessonNote(l.id);if(!note)throw Error('The notes for '+l.title+' could not be loaded.');return note;}));
   const plan=duplicateTopicPlan(data,lessons,notes,sourceBatchId,destination,number,conflict.occupied.length>0&&confirmed);
   await batch(plan);setResult({courseId:course,batchId:destination});notify('Complete topic copied as a draft.');
  }catch(err){setError((err as Error).message);}finally{setBusy(false);}}}>
 <div className="form-body"><p>{lessons.length} lesson records and {work.length} assignments / quizzes will be copied into the destination module as drafts. Review the questions and set new deadlines before publishing.</p>
 <div className="form-grid"><label className="form-field"><span>Destination course</span><select disabled={busy} value={course} onChange={e=>{setCourse(e.target.value);setDestination('');setConfirmed(false);setError('');}}>{data.courses.filter(c=>c.active!==false).map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
 <label className="form-field"><span>Destination module / batch *</span><select required disabled={busy} value={destination} onChange={e=>{setDestination(e.target.value);setConfirmed(false);setError('');}}><option value="">Choose a module</option>{data.batches.filter(b=>b.courseId===course&&b.active).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
 <label className="form-field"><span>{sectionLabel(lessons[0])} number in the copy *</span><input required type="number" min="1" max="520" step="1" disabled={busy} value={number} onChange={e=>{setNumber(Number(e.target.value));setConfirmed(false);setError('');}}/></label></div>
 {conflict.same.length>0&&<div className="error" role="alert">This {section} is already in the destination module ({conflict.same[0].weekTitle||conflict.same[0].title}). Choose another module; the same content cannot be copied twice.</div>}
 {!conflict.same.length&&conflict.occupied.length>0&&<div className="notice-bar" role="alert">{sectionLabel(lessons[0])} {number} already contains “{conflict.occupied[0].weekTitle||conflict.occupied[0].title}”. Confirm below only if you want to add different content to this existing section.</div>}
 {!conflict.same.length&&destination&&<label className="check-line"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>{conflict.occupied.length?`Yes, add this copy to the existing ${section} ${number}.`:`Yes, create a new draft copy of this ${section}.`}</label>}
 {error&&<div className="error" role="alert">{error}</div>}</div><div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||!destination||!confirmed||!!conflict.same.length}>{busy?'Copying…':'Duplicate complete topic'}</button></div></form>
 </Modal>;
}
export function PublishTopic({lessons,sourceBatchId,onClose}:{lessons:Row[];sourceBatchId:string;onClose:()=>void}){
 const {data,batch,readLessonNote,notify}=useApp();
 return <Modal title="Publish complete topic" onClose={onClose}><div className="pad"><p>Release the recordings, notes, materials and all linked quizzes in this topic to this module’s enrolled students.</p></div><Form fields={[]} onCancel={onClose} submit="Publish topic & activities" onSave={async()=>{
  const work=topicAssignments(data,lessons,sourceBatchId),changes:{table:Table;row:Row}[]=[];
  for(const l of lessons){
   const row:Row={...l,published:true};
   if(l.hasManagedNotes){const note=await readLessonNote(l.id);if(!note)throw Error('Notes could not be loaded.');row.notesPublished=!!note.body?.trim();row.notesReleaseAt=0;changes.push({table:'lessonNotes',row:{...note,published:row.notesPublished,releaseAt:0}});}
   const decks=(data.flashcardDecks||[]).filter(d=>d.lessonId===l.id||!d.lessonId&&d.id===l.id);if(decks.length){for(const deck of decks){validateCards(deck.cards);changes.push({table:'flashcardDecks',row:{...deck,published:true}});}Object.assign(row,flashcardMetadata(decks.map(d=>({id:d.id,title:d.title,count:d.cards.length,published:true}))));}
   changes.push({table:'lessons',row});
  }
  changes.push(...work.map(a=>({table:'assignments' as const,row:{...a,published:true,releaseAt:0}})));
  if(changes.length>190)throw Error('Publish smaller sections individually.');
  for(const change of changes){if(change.table==='assignments'){validate('assignments',change.row);validateAssignmentBatch(change.row,data);validateAssignmentLesson(change.row,data);}else if(change.table==='lessons')validate('lessons',change.row);}
  await batch(changes);notify('Topic and linked activities published.');onClose();
 }}/></Modal>;
}
