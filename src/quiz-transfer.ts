import { assignmentAudienceFields } from './assignment-audience';
import type { Data, Row } from './domain';

export type QuizDestination = { courseId: string; batchId: string };

export function quizDestinations(data: Data, selected: QuizDestination[]): QuizDestination[] {
 const unique = [...new Map(selected.map(item => [`${item.courseId}:${item.batchId}`, item])).values()];
 if (!unique.length) throw Error('Choose at least one destination course or module.');
 if (unique.length > 30) throw Error('Choose up to 30 destinations at a time.');
 for (const item of unique) {
  const course = data.courses.find(c => c.id === item.courseId && c.active !== false);
  if (!course) throw Error('One selected course is no longer active.');
  if (item.batchId && !data.batches.some(b => b.id === item.batchId && b.courseId === item.courseId && b.active))
   throw Error('One selected module is no longer active in its course.');
 }
 if (unique.some(item => !item.batchId && unique.some(other => other.courseId === item.courseId && !!other.batchId)))
  throw Error('Choose either all course students or individual modules for each course to avoid showing the activity twice.');
 return unique;
}

export function quizCopyPlan(source: Row, data: Data, selected: QuizDestination[], makeId: () => string, at = new Date().toISOString()) {
 return quizDestinations(data, selected).map(({courseId, batchId}) => {
  const row: Row = {
   ...structuredClone(source),
   id: makeId(),
   courseId,
   ...assignmentAudienceFields(batchId ? [batchId] : [], !batchId),
   lessonId: '',
   published: false,
   publicShare: false,
   releaseAt: 0,
   deadlineAt: 0,
   dueDate: '',
   createdAt: at,
  };
  delete row.practiceSeriesId;
  delete row.practiceDate;
  delete row.expectedQuestionCount;
  return { table: 'assignments' as const, row };
 });
}
