import { describe, expect, it } from 'vitest';
import { emptyData } from './domain';
import { assignmentDeletionBlocker } from './assignment-deletion';

describe('assignment deletion safeguards', () => {
 it('allows a draft with no student or repeating task records', () => {
  expect(assignmentDeletionBlocker(emptyData(), { id: 'a1', published: false })).toBeNull();
 });
 it('keeps published work and submissions from being deleted', () => {
  const data = emptyData();
  data.submissions.push({ id: 's1', assignmentId: 'a1', mark: 8 });
  expect(assignmentDeletionBlocker(data, { id: 'a1', published: true })).toMatch(/Unpublish/);
  expect(assignmentDeletionBlocker(data, { id: 'a1', published: false })).toMatch(/answers or marks/);
 });
 it('preserves previous attempts, progress, and scheduled practice', () => {
  const data = emptyData();
  data.submissionVersions.push({ id: 'old', assignmentId: 'a1' });
  expect(assignmentDeletionBlocker(data, { id: 'a1', published: false })).toMatch(/answers or marks/);
  data.submissionVersions = [];
  data.taskProgress.push({ id: 'p1', recordId: 'a1' });
  expect(assignmentDeletionBlocker(data, { id: 'a1', published: false })).toMatch(/progress/);
  data.taskProgress = [];
  expect(assignmentDeletionBlocker(data, { id: 'a1', published: false, practiceSeriesId: 'r1' })).toMatch(/repeating/);
 });
});
