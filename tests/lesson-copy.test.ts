import { describe, expect, it } from 'vitest';
import { emptyData } from '../src/domain';
import { lessonCopyPlan } from '../src/lesson-copy';

describe('copying a lesson to several destinations', () => {
 it('keeps the recording, materials, notes and linked quiz in separate hidden drafts', () => {
  const data = emptyData();
  data.courses = [{ id: 'al27', active: true }, { id: 'al28', active: true }];
  data.batches = [{ id: 'culture27', courseId: 'al27', active: true }, { id: 'culture28', courseId: 'al28', active: true }];
  const source = { id: 'lesson-original', courseId: 'al27', batchId: 'culture27', title: 'Culture', published: true, visibility: 'members', recordingUrl: 'https://youtu.be/abcdefghijk', resourceUrl: 'https://example.com/tute', quizId: 'quiz-original', hasManagedNotes: true, notesPublished: true, recordingHiddenInBatches: ['old-module'] };
  data.assignments = [{ id: 'quiz-original', courseId: 'al27', batchId: 'culture27', lessonId: source.id, title: 'Culture quiz', kind: 'form', published: true, publicShare: true, formQuestions: [{ id: 'q1', label: 'Question' }], releaseAt: 100, deadlineAt: 200, practiceSeriesId: 'old-series' }];
  let lessonNumber = 0, quizNumber = 0;
  const changes = lessonCopyPlan(source, data, { id: source.id, body: 'Saved notes', published: true, releaseAt: 100 }, [{ courseId: 'al27', batchId: 'culture27' }, { courseId: 'al28', batchId: 'culture28' }], () => `lesson-${++lessonNumber}`, () => `quiz-${++quizNumber}`);
  expect(changes).toHaveLength(6);
  const lessons = changes.filter(change => change.table === 'lessons').map(change => change.row);
  const quizzes = changes.filter(change => change.table === 'assignments').map(change => change.row);
  const notes = changes.filter(change => change.table === 'lessonNotes').map(change => change.row);
  expect(lessons.map(row => [row.courseId, row.batchId, row.quizId])).toEqual([['al27', 'culture27', 'quiz-1'], ['al28', 'culture28', 'quiz-2']]);
  for (const lesson of lessons) expect(lesson).toMatchObject({ published: false, publicShare: false, visibility: 'members', recordingUrl: source.recordingUrl, resourceUrl: source.resourceUrl, notesPublished: false, copiedFrom: source.id });
  expect(lessons.every(lesson => lesson.recordingHiddenInBatches === undefined)).toBe(true);
  expect(quizzes.map(row => [row.courseId, row.lessonId])).toEqual([['al27', 'lesson-1'], ['al28', 'lesson-2']]);
  expect(quizzes.every(row => !row.published && !row.publicShare && row.releaseAt === 0 && row.deadlineAt === 0 && row.practiceSeriesId === undefined)).toBe(true);
  expect(notes.map(row => [row.id, row.body, row.published])).toEqual([['lesson-1', 'Saved notes', false], ['lesson-2', 'Saved notes', false]]);
  expect(source.published).toBe(true);
  expect(data.assignments[0].published).toBe(true);
 });
 it('supports a course-wide copy and rejects a missing saved note', () => {
  const data = emptyData();
  data.courses = [{ id: 'al', active: true }];
  const source = { id: 'lesson-original', courseId: 'al', batchId: '', hasManagedNotes: true };
  const destinations = [{ courseId: 'al', batchId: '' }];
  expect(() => lessonCopyPlan(source, data, null, destinations, () => 'new', () => 'q')).toThrow(/notes/);
  const plan = lessonCopyPlan(source, data, { id: source.id, body: 'Note' }, destinations, () => 'new', () => 'q');
  expect(plan.find(change => change.table === 'lessons')?.row).toMatchObject({ batchId: '', audience: 'course', published: false });
 });
 it('does not restore a recording removed from the source module', () => {
  const data = emptyData();
  data.courses = [{ id: 'al', active: true }];
  data.batches = [{ id: 'source', courseId: 'al', active: true }, { id: 'target', courseId: 'al', active: true }];
  const source = { id: 'lesson-original', courseId: 'al', batchId: '', recordingUrl: 'https://youtu.be/abcdefghijk', recordingHiddenInBatches: ['source'] };
  const plan = lessonCopyPlan(source, data, null, [{ courseId: 'al', batchId: 'target' }], () => 'lesson-copy', () => 'quiz-copy', 'source');
  expect(plan.find(change => change.table === 'lessons')?.row.recordingUrl).toBe('');
 });
});
