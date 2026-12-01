import { describe, expect, it } from 'vitest';
import { prepareTransferDocuments } from '../src/transfer-document-copies';

describe('copied lesson and quiz documents', () => {
 it('assigns uploaded files to the new lesson and quiz IDs', async () => {
  const changes = [
   { table: 'lessons' as const, row: { id: 'lesson-new', resourceUrl: 'old-material', tutes: [{ id: 't1', url: 'old-tute' }] } },
   { table: 'assignments' as const, row: { id: 'quiz-new', worksheetUrl: 'old-worksheet' } },
  ];
  const calls:string[]=[];
  const prepared=await prepareTransferDocuments(changes,async(url,scope)=>{calls.push(`${scope.kind}:${scope.kind==='material'?scope.lessonId:scope.assignmentId}:${url}`);return `copied-${url}`;});
  expect(calls).toEqual(['material:lesson-new:old-material','material:lesson-new:old-tute','worksheet:quiz-new:old-worksheet']);
  expect(prepared[0].row).toMatchObject({resourceUrl:'copied-old-material',tutes:[{url:'copied-old-tute'}]});
  expect(prepared[1].row.worksheetUrl).toBe('copied-old-worksheet');
  expect(changes[0].row.resourceUrl).toBe('old-material');
 });
});
