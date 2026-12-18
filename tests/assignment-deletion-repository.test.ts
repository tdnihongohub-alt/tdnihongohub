import { beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ records: new Map<string, Record<string, any>>(), set: vi.fn(), update: vi.fn(), remove: vi.fn() }));
vi.mock('../src/firebase', () => ({ db: {}, publicDb: null }));
vi.mock('@firebase/firestore', () => ({
 doc: (_db: unknown, table: string, id: string) => ({ path: `${table}/${id}`, id }),
 collection: (_db: unknown, table: string) => ({ table }),
 where: (field: string, op: string, value: unknown) => ({ field, op, value }),
 limit: (count: number) => ({ count }),
 query: (source: any, ...filters: any[]) => ({ ...source, filters }),
 getDocs: async (q: any) => ({ docs: [...mock.records.entries()].filter(([path, row]) => path.startsWith(q.table + '/') && q.filters.every((f: any) => !f.field || (f.op === 'array-contains' ? row[f.field]?.includes(f.value) : row[f.field] === f.value))).map(([path, value]) => ({ id: path.split('/').pop(), data: () => value })), empty: ![...mock.records.entries()].some(([path, row]) => path.startsWith(q.table + '/') && q.filters.every((f: any) => !f.field || (f.op === 'array-contains' ? row[f.field]?.includes(f.value) : row[f.field] === f.value))) }),
 runTransaction: async (_db: unknown, run: (tx: any) => Promise<void>) => run({ get: async (ref: any) => { const value = mock.records.get(ref.path); return { id: ref.id, ref, exists: () => !!value, data: () => value }; }, set: mock.set, update: mock.update, delete: mock.remove }),
 getDoc: vi.fn(), setDoc: vi.fn(), deleteDoc: vi.fn(), writeBatch: vi.fn(), onSnapshot: vi.fn()
}));
import { deleteAssignment } from '../src/repository';

const assignment = { id: 'quiz-1', title: 'Kanji practice', courseId: 'n4', published: false };

describe('audited assignment deletion', () => {
 beforeEach(() => { vi.clearAllMocks(); mock.records.clear(); mock.records.set('assignments/quiz-1', { title: assignment.title, courseId: 'n4', published: false }); mock.records.set('settings/learningRevision', { revision: 'old' }); mock.records.set('lessons/week-1', { title: 'Kanji', quizId: assignment.id }); });
 it('deletes an unused draft and detaches its lesson without touching student records', async () => {
  await deleteAssignment(assignment, 'teacher');
  expect(mock.remove).toHaveBeenCalledWith({ path: 'assignments/quiz-1', id: 'quiz-1' });
  expect(mock.update).toHaveBeenCalledWith({ path: 'lessons/week-1', id: 'week-1' }, { quizId: '', quizState: 'coming_soon' });
  expect(mock.set.mock.calls.find(call => call[0].path.startsWith('audit/'))?.[1]).toMatchObject({ action: 'assignment_deleted', before: assignment, detachedLessons: ['week-1'], actor: 'teacher' });
  expect([...mock.set.mock.calls, ...mock.update.mock.calls, ...mock.remove.mock.calls].some(call => /^(submissions|submissionVersions|taskProgress|quizTimers)\//.test(call[0].path))).toBe(false);
 });
 it('detaches just the deleted activity from multi-quiz and homework links', async () => {
  mock.records.set('lessons/multiple', {title:'Multiple',quizId:'other',quizIds:['other','quiz-1'],homeworkIds:['hw'],syllabusQuizIds:['quiz-1','other']});
  mock.records.set('lessons/homework', {title:'Homework',homeworkIds:['quiz-1','hw']});
  await deleteAssignment(assignment,'teacher');
  expect(mock.update).toHaveBeenCalledWith({path:'lessons/multiple',id:'multiple'},{quizId:'other',quizState:'linked',quizIds:['other'],syllabusQuizIds:['other']});
  expect(mock.update).toHaveBeenCalledWith({path:'lessons/homework',id:'homework'},{homeworkIds:['hw']});
 });
 it('refuses deletion after a student starts a response', async () => {
  mock.records.set('submissions/student_quiz-1', { assignmentId: assignment.id, status: 'draft' });
  await expect(deleteAssignment(assignment, 'teacher')).rejects.toThrow(/Student answers/);
  expect(mock.remove).not.toHaveBeenCalled();
  expect(mock.update).not.toHaveBeenCalled();
 });
 it('refuses deletion of a published activity or timed attempt', async () => {
  mock.records.set('assignments/quiz-1', { title: assignment.title, courseId: 'n4', published: true });
  await expect(deleteAssignment({ ...assignment, published: true }, 'teacher')).rejects.toThrow(/Unpublish/);
  mock.records.set('assignments/quiz-1', { title: assignment.title, courseId: 'n4', published: false });
  mock.records.set('quizTimers/student_quiz-1_0', { assignmentId: assignment.id });
  await expect(deleteAssignment(assignment, 'teacher')).rejects.toThrow(/timed quiz/);
  expect(mock.remove).not.toHaveBeenCalled();
 });
});
