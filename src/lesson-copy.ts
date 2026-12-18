import { lessonActivityIds } from './lesson-activities';
import { syllabusDependencyLessons } from './syllabus-resources';
import { copyFlashcards,remapSyllabusLinks } from './flashcards';
import { assignmentAudienceFields } from './assignment-audience';
import type { Data, Row, Table } from './domain';
import { quizDestinations } from './quiz-transfer';
import type { QuizDestination } from './quiz-transfer';
import { topicAssignments } from './topic-duplication';
import { isRecordingRemoved } from './recording-removal';

export function lessonCopyPlan(source: Row, data: Data, note: Row | Row[] | null, selected: QuizDestination[], makeLessonId: () => string, makeAssignmentId: () => string, sourceBatchId = source.batchId || '', at = new Date().toISOString(),allowDuplicate=false,rootSources:Row[]=[source]) {
 const destinations = quizDestinations(data, selected);
 const sources=syllabusDependencyLessons(data,rootSources,sourceBatchId);
 const notes=Array.isArray(note)?note:note?[note]:[];
 for(const row of sources)if(row.hasManagedNotes&&!notes.some(n=>n.id===row.id))throw Error('Saved notes could not be loaded. Try again before copying this topic.');
 if(!allowDuplicate&&rootSources.some(root=>lessonCopyConflicts(root,data,destinations).length))throw Error('This topic already exists in a selected destination. Confirm before making another copy.');
 const linked = topicAssignments(data, sources, sourceBatchId);
 for(const row of sources)for(const id of [...lessonActivityIds(row),...(row.syllabusQuizIds||[]),...(row.syllabusQuizId?[row.syllabusQuizId]:[])])if(!linked.some(quiz=>quiz.id===id))throw Error('A linked syllabus quiz could not be loaded. Refresh before copying.');
 const changes: { table: Table; row: Row }[] = [];
 for (const { courseId, batchId } of destinations) {
  const lessonIds=new Map(sources.map(row=>[row.id,makeLessonId()]));
  const primaryId=lessonIds.get(source.id)!;
  const ids = new Map(linked.map(assignment => [assignment.id, makeAssignmentId()]));
  for(const original of sources){
  const id=lessonIds.get(original.id)!;
  const lesson: Row = {
   ...structuredClone(original), id, courseId,
   ...assignmentAudienceFields(batchId ? [batchId] : [], !batchId),
   visibility: 'members', published: false, publicShare: false,
   quizId: original.quizId ? ids.get(original.quizId) || '' : '',
   quizState: original.quizId && ids.has(original.quizId) ? 'linked' : 'coming_soon',
   createdAt: at, copiedFrom: original.id,copiedAsSyllabusDependency:!rootSources.some(root=>root.id===original.id),
  };
  delete lesson.recordingHiddenInBatches;
  if (isRecordingRemoved(original, sourceBatchId)) { lesson.recordingUrl = ''; lesson.recordingState = 'removed'; }
  if (original.hasManagedNotes) {
   changes.push({ table: 'lessonNotes', row: { ...structuredClone(notes.find(note=>note.id===original.id)!), id,copiedFrom:original.id, published: false, releaseAt: 0 } });
   lesson.notesPublished = false;
   lesson.notesReleaseAt = 0;
  }
  changes.push(...copyFlashcards(data,original,lesson));remapSyllabusLinks(lesson,lessonIds,ids);
  changes.push({ table: 'lessons', row: lesson });
  }
  for (const original of linked) {
   const copy: Row = {
    ...structuredClone(original), id: ids.get(original.id)!, courseId,
    ...assignmentAudienceFields(batchId ? [batchId] : [], !batchId),
    lessonId: lessonIds.get(original.lessonId)||primaryId, published: false, publicShare: false,
    releaseAt: 0, deadlineAt: 0, dueDate: '',
    createdAt: at, copiedFrom: original.id,
   };
   delete copy.practiceSeriesId;
   delete copy.practiceDate;
   delete copy.expectedQuestionCount;
   changes.push({ table: 'assignments', row: copy });
  }
 }
 if (changes.length > (rootSources.length>1?450:190)) throw Error('This lesson has too many linked activities for the selected destinations. Choose fewer destinations.');
 return changes;
}

export function lessonCopyConflicts(source:Row,data:Data,destinations:QuizDestination[]){const title=String(source.title||'').normalize('NFKC').trim().toLocaleLowerCase();return data.lessons.filter(row=>destinations.some(destination=>row.courseId===destination.courseId&&(!row.batchId||(row.batchId||'')===destination.batchId))&&(row.id===source.id||row.copiedFrom===source.id||title&&String(row.title||'').normalize('NFKC').trim().toLocaleLowerCase()===title));}
