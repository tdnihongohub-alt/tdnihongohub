import type { Data,Row,Table } from './domain';
import { uid } from './domain';
import { assignmentAppliesToBatch,assignmentAudienceFields } from './assignment-audience';
import { isRecordingRemoved } from './recording-removal';
export function topicAssignments(data:Data,lessons:Row[],sourceBatchId:string){
 const ids=new Set(lessons.map(l=>l.id)),quizzes=new Set(lessons.map(l=>l.quizId).filter(Boolean));
 return data.assignments.filter(a=>a.courseId===lessons[0]?.courseId&&assignmentAppliesToBatch(a,sourceBatchId)&&(ids.has(a.lessonId)||quizzes.has(a.id)));
}
export function duplicateTopicPlan(data:Data,lessons:Row[],notes:Row[],sourceBatchId:string,destinationId:string,number:number){
 const destination=data.batches.find(b=>b.id===destinationId&&b.active);
 if(!destination)throw Error('Choose an active destination module.');
 if(!lessons.length)throw Error('Choose a topic to duplicate.');
 if(!Number.isInteger(number)||number<1||number>520)throw Error('Choose a section number from 1 to 520.');
 const assignments=topicAssignments(data,lessons,sourceBatchId);
 const lessonIds=new Map(lessons.map(l=>[l.id,uid('LES-')]));
 const assignmentIds=new Map(assignments.map(a=>[a.id,uid('ASN-')]));
 const scope=assignmentAudienceFields([destination.id]);
 const changes:{table:Table;row:Row}[]=[];
 const createdAt=new Date().toISOString();
 for(const original of lessons){
  const id=lessonIds.get(original.id)!;
  const row:Row={...original,id,courseId:destination.courseId,batchId:destination.id,weekNumber:number,published:false,publicShare:false,visibility:'members',createdAt,copiedFrom:original.id};
  delete row.batchIds;delete row.audience;delete row.recordingHiddenInBatches;
  if(isRecordingRemoved(original,sourceBatchId)){row.recordingUrl='';row.recordingState='removed';}
  if(row.quizId){row.quizId=assignmentIds.get(row.quizId)||'';row.quizState=row.quizId?'linked':'coming_soon';}
  if(row.hasManagedNotes){
   const note=notes.find(n=>n.id===original.id);if(!note)throw Error('A saved note could not be loaded. Try again before duplicating.');
   changes.push({table:'lessonNotes',row:{...note,id,published:false,releaseAt:0}});
   row.notesPublished=false;row.notesReleaseAt=0;
  }
  changes.push({table:'lessons',row});
 }
 for(const original of assignments){
  const sourceLesson=lessonIds.get(original.lessonId)||lessonIds.get(lessons.find(l=>l.quizId===original.id)?.id||'')||lessonIds.get(lessons[0].id)!;
  const row:Row={...original,id:assignmentIds.get(original.id)!,courseId:destination.courseId,...scope,lessonId:sourceLesson,published:false,publicShare:false,releaseAt:0,deadlineAt:0,dueDate:'',createdAt,copiedFrom:original.id};
  delete row.practiceSeriesId;delete row.practiceDate;delete row.expectedQuestionCount;
  changes.push({table:'assignments',row});
 }
 if(changes.length>190)throw Error('This topic is too large for one duplication. Copy smaller sections.');
 if(destination.learningLayout!=='grouped')changes.push({table:'batches',row:{...destination,learningLayout:'grouped'}});
 return changes;
}

