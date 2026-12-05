import { copyFlashcards,remapSyllabusLinks } from './flashcards';
import { assignmentAudienceFields } from './assignment-audience';
import type { Data, Row, Table } from './domain';
import { quizDestinations } from './quiz-transfer';
import type { QuizDestination } from './quiz-transfer';
import { topicAssignments } from './topic-duplication';
import { isRecordingRemoved } from './recording-removal';

export function lessonCopyPlan(source: Row, data: Data, note: Row | null, selected: QuizDestination[], makeLessonId: () => string, makeAssignmentId: () => string, sourceBatchId = source.batchId || '', at = new Date().toISOString()) {
 const destinations = quizDestinations(data, selected);
 if (source.hasManagedNotes && !note) throw Error('Saved notes could not be loaded. Try again before copying this lesson.');
 const linked = topicAssignments(data, [source], sourceBatchId);
 const changes: { table: Table; row: Row }[] = [];
 for (const { courseId, batchId } of destinations) {
  const id = makeLessonId();
  const ids = new Map(linked.map(assignment => [assignment.id, makeAssignmentId()]));
  const lesson: Row = {
   ...structuredClone(source), id, courseId,
   ...assignmentAudienceFields(batchId ? [batchId] : [], !batchId),
   visibility: 'members', published: false, publicShare: false,
   quizId: source.quizId ? ids.get(source.quizId) || '' : '',
   quizState: source.quizId && ids.has(source.quizId) ? 'linked' : 'coming_soon',
   createdAt: at, copiedFrom: source.id,
  };
  delete lesson.recordingHiddenInBatches;
  if (isRecordingRemoved(source, sourceBatchId)) { lesson.recordingUrl = ''; lesson.recordingState = 'removed'; }
  if (source.hasManagedNotes) {
   changes.push({ table: 'lessonNotes', row: { ...structuredClone(note!), id, published: false, releaseAt: 0 } });
   lesson.notesPublished = false;
   lesson.notesReleaseAt = 0;
  }
  changes.push(...copyFlashcards(data,source,lesson));remapSyllabusLinks(lesson,new Map([[source.id,id]]),ids);
  changes.push({ table: 'lessons', row: lesson });
  for (const original of linked) {
   const copy: Row = {
    ...structuredClone(original), id: ids.get(original.id)!, courseId,
    ...assignmentAudienceFields(batchId ? [batchId] : [], !batchId),
    lessonId: id, published: false, publicShare: false,
    releaseAt: 0, deadlineAt: 0, dueDate: '',
    createdAt: at, copiedFrom: original.id,
   };
   delete copy.practiceSeriesId;
   delete copy.practiceDate;
   delete copy.expectedQuestionCount;
   changes.push({ table: 'assignments', row: copy });
  }
 }
 if (changes.length > 190) throw Error('This lesson has too many linked activities for the selected destinations. Choose fewer destinations.');
 return changes;
}
