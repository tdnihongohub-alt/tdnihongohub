import { describe, expect, it } from 'vitest';
import { emptyData } from '../src/domain';
import { transferPublicationPlan } from '../src/transfer-publication';

const lesson = { id: 'copy-lesson', copiedFrom: 'source-lesson', title: 'Japanese culture', courseId: 'al28', batchId: 'culture28', module: 'Culture', notes: '', recordingUrl: '', resourceUrl: '', visibility: 'members', published: false };
const quiz = { id: 'copy-quiz', copiedFrom: 'source-quiz', title: 'Culture quiz', courseId: 'al28', batchId: 'culture28', lessonId: lesson.id, kind: 'form', instructions: 'Answer the questions.', worksheetUrl: '', formQuestions: [{ id: 'q1', label: 'Which season?', type: 'choice', required: true, options: ['Spring', 'Autumn'], correctOption: 0 }], maxMark: 1, dueDate: '', published: false, releaseAt: 0, deadlineAt: 0 };

describe('release choices for transferred work', () => {
 it('publishes copied lessons, previously published quizzes and notes immediately', () => {
  const data = emptyData(); data.assignments = [{ id: 'source-quiz', published: true }];
  const plan = transferPublicationPlan([{ table: 'lessons', row: lesson }, { table: 'assignments', row: quiz }, { table: 'lessonNotes', row: { id: lesson.id, body: 'Notes', published: false, releaseAt: 0 } }], data, 'lessons', 'publish', 0, { id: 'source-lesson', published: true, releaseAt: 0 });
  expect(plan.map(change => change.row.published)).toEqual([true, true, true]);
  expect(plan[1].row.deadlineAt).toBe(0);
 });
 it('keeps a source draft quiz hidden when its copied lesson is published', () => {
  const data = emptyData(); data.assignments = [{ id: 'source-quiz', published: false }];
  const plan = transferPublicationPlan([{ table: 'lessons', row: lesson }, { table: 'assignments', row: quiz }], data, 'lessons', 'publish');
  expect(plan.map(change => change.row.published)).toEqual([true, false]);
 });
 it('schedules copied standalone quizzes and rejects a past release', () => {
  const data = emptyData();
  const now = 1000, releaseAt = 2000;
  const plan = transferPublicationPlan([{ table: 'assignments', row: quiz }], data, 'assignments', 'schedule', releaseAt, null, now);
  expect(plan[0].row).toMatchObject({ published: true, releaseAt, deadlineAt: 0 });
  expect(() => transferPublicationPlan([{ table: 'assignments', row: quiz }], data, 'assignments', 'schedule', now, null, now)).toThrow(/future/);
 });
 it('keeps every copied item hidden when draft is chosen', () => {
  const data = emptyData();
  const plan = transferPublicationPlan([{ table: 'lessons', row: lesson }, { table: 'assignments', row: quiz }, { table: 'lessonNotes', row: { id: lesson.id, body: 'Notes', published: false } }], data, 'lessons', 'draft', 0, { id: 'note', published: true });
  expect(plan.every(change => change.row.published === false)).toBe(true);
 });
});
