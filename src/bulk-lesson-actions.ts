import type { Data,Row,Table } from './domain';
import { duplicateTopicPlan } from './topic-duplication';
import { moduleLessons,weekGroups } from './weekly-learning';

export const bulkLessonLimit=20;

export function bulkLessonCopyPlan(data:Data,lessons:Row[],notes:Row[],sourceBatchId:string,destinationBatchId:string){
 if(!lessons.length)throw Error('Select at least one lesson.');
 if(lessons.length>bulkLessonLimit)throw Error(`Choose up to ${bulkLessonLimit} lessons at a time.`);
 const courseId=lessons[0].courseId;
 if(lessons.some(l=>l.courseId!==courseId||l.batchId&&l.batchId!==sourceBatchId))throw Error('Select lessons from one module.');
 const displayed=weekGroups(moduleLessons(data,courseId,sourceBatchId,'',true));
 const numbers=new Map(displayed.flatMap(g=>g.lessons.map(l=>[l.id,g.number] as const)));
 const changes:{table:Table;row:Row}[]=[];
 for(const lesson of lessons){
  const plan=duplicateTopicPlan(data,[lesson],notes.filter(n=>n.id===lesson.id),sourceBatchId,destinationBatchId,numbers.get(lesson.id)||Number(lesson.weekNumber)||1);
  changes.push(...plan.filter(change=>change.table!=='batches'));
 }
 const destination=data.batches.find(b=>b.id===destinationBatchId);
 if(!destination)throw Error('Choose a destination module.');
 if(destination.learningLayout!=='grouped')changes.push({table:'batches',row:{...destination,learningLayout:'grouped'}});
 if(changes.length>190)throw Error('This selection is too large to copy at once. Select fewer lessons.');
 return changes;
}

export function bulkLessonMoveBlocker(data:Data,lessons:Row[]){
 if(!lessons.length)return 'Select at least one lesson.';
 if(lessons.length>bulkLessonLimit)return `Choose up to ${bulkLessonLimit} lessons at a time.`;
 for(const lesson of lessons){
  if(lesson.published||lesson.practiceSeriesId)return `${lesson.title} is published or scheduled. Copy it as a draft instead.`;
  if(data.flashcardDecks?.some(d=>d.lessonId===lesson.id||d.id===lesson.id))return `${lesson.title} has flashcards. Copy it as a draft to keep them together.`;
  if(lesson.hasManagedNotes)return `${lesson.title} has saved notes. Copy it as a draft to keep them together.`;
  if(data.assignments.some(a=>a.lessonId===lesson.id||a.id===lesson.quizId)||data.sessions.some(s=>s.lessonId===lesson.id))return `${lesson.title} has linked work or classes. Copy it instead.`;
  if(data.progress.some(p=>p.lessonId===lesson.id)||data.taskProgress.some(p=>p.recordId===lesson.id||String(p.taskId||'').includes(lesson.id)))return `${lesson.title} has student progress. Copy it instead.`;
 }
 return '';
}
