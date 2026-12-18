import { lessonActivityIds } from './lesson-activities';
import { syllabusQuizIds,syllabusDependencyLessons } from './syllabus-resources';
import { copyFlashcards,remapSyllabusLinks } from './flashcards';
import { assignmentAudienceFields,assignmentBatchIds } from './assignment-audience';
import { uid,type Data,type Row,type Table } from './domain';
import { isRecordingRemoved } from './recording-removal';

export function moduleTeachingContent(data:Data,source:Row){
 const lessons=syllabusDependencyLessons(data,data.lessons.filter(l=>l.courseId===source.courseId&&l.batchId===source.id),source.id);
 const lessonIds=new Set(lessons.map(l=>l.id));
 const quizIds=new Set(lessons.flatMap(l=>[...syllabusQuizIds(l),...lessonActivityIds(l)]));
 const assignments=data.assignments.filter(a=>a.courseId===source.courseId&&(assignmentBatchIds(a).includes(source.id)||lessonIds.has(a.lessonId)||quizIds.has(a.id)));
 return {lessons,assignments};
}

export function copyModulePlan(data:Data,source:Row,destinationCourseId:string,name:string,notes:Row[]){
 if(!data.courses.some(c=>c.id===destinationCourseId&&c.active!==false))throw Error('Choose an active destination course.');
 if(!name.trim())throw Error('Enter a name for the copied module.');
 const {lessons,assignments}=moduleTeachingContent(data,source);
 const newId=uid('MOD-'),createdAt=new Date().toISOString();
 const lessonIds=new Map(lessons.map(l=>[l.id,uid('LES-')]));
 const assignmentIds=new Map(assignments.map(a=>[a.id,uid('ASN-')]));
 const changes:{table:Table;row:Row}[]=[{table:'batches',row:{...source,id:newId,courseId:destinationCourseId,name:name.trim(),active:false,createdAt,copiedFrom:source.id}}];
 for(const original of lessons){
  const id=lessonIds.get(original.id)!;
  const row:Row={...original,id,courseId:destinationCourseId,batchId:newId,published:false,visibility:'members',createdAt,copiedFrom:original.id};
  delete row.recordingHiddenInBatches;
  if(isRecordingRemoved(original,source.id)){row.recordingUrl='';row.recordingState='removed';}
  if(row.quizId){row.quizId=assignmentIds.get(row.quizId)||'';row.quizState=row.quizId?'linked':'coming_soon';}
  if(row.hasManagedNotes){
   const note=notes.find(n=>n.id===original.id);
   if(!note)throw Error('Saved notes could not be loaded. Try again before copying.');
   changes.push({table:'lessonNotes',row:{...note,id,published:false,releaseAt:0}});
   row.notesPublished=false;row.notesReleaseAt=0;
  }
  changes.push(...copyFlashcards(data,original,row));remapSyllabusLinks(row,lessonIds,assignmentIds);
  changes.push({table:'lessons',row});
 }
 for(const original of assignments){
  const row:Row={...original,id:assignmentIds.get(original.id)!,courseId:destinationCourseId,...assignmentAudienceFields([newId]),lessonId:lessonIds.get(original.lessonId)||'',published:false,releaseAt:0,deadlineAt:0,dueDate:'',createdAt,copiedFrom:original.id};
  delete row.practiceSeriesId;delete row.practiceDate;delete row.expectedQuestionCount;
  changes.push({table:'assignments',row});
 }
 if(changes.length>190)throw Error('This module is too large for one copy. Copy its topics in smaller groups.');
 return changes;
}
