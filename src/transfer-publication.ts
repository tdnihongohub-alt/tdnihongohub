import { flashcardMetadata } from './flashcards';
import { validateSchedule } from './assignment-scheduling';
import { validate } from './domain';
import type { Data, Row, Table } from './domain';

export type TransferRelease = 'publish' | 'schedule' | 'draft';
type Change = { table: Table; row: Row };

export function transferPublicationPlan(changes: Change[], data: Data, primary: 'lessons' | 'assignments', release: TransferRelease, releaseAt = 0, sourceNote: Row | Row[] | null = null, now = Date.now()): Change[] {
 if (release === 'schedule' && primary === 'lessons') throw Error('Lessons can be published now or kept as drafts. Schedule individual quizzes and assignments from their transfer dialog.');
 if (release === 'schedule' && (!Number.isFinite(releaseAt) || releaseAt <= now)) throw Error('Choose a future release date and time in Sri Lanka time.');
 return changes.map(change => {
  const row: Row = { ...change.row };
  if(change.table==='flashcardDecks'){row.published=release==='publish'&&data.flashcardDecks?.some(d=>d.id===row.copiedFrom&&d.published)===true;}
  if (change.table === 'lessons') {
   const decks=changes.filter(c=>c.table==='flashcardDecks'&&c.row.lessonId===row.id);if(decks.length)Object.assign(row,flashcardMetadata(decks.map(({row:d})=>({id:d.id,title:d.title,count:d.cards.length,published:release==='publish'&&data.flashcardDecks?.some(source=>source.id===d.copiedFrom&&source.published)===true}))));
   row.published = release === 'publish'&&(!row.copiedAsSyllabusDependency||data.lessons.some(source=>source.id===row.copiedFrom&&source.published));
   if(row.hasManagedNotes){const source=Array.isArray(sourceNote)?sourceNote.find(note=>note.id===row.copiedFrom):sourceNote;row.notesPublished=row.published&&source?.published===true;row.notesReleaseAt=row.notesPublished?Number(source?.releaseAt)||0:0;}
   if (row.published) validate('lessons', row);
  }
  if (change.table === 'assignments') {
   const sourcePublished = data.assignments.find(a => a.id === row.copiedFrom)?.published === true;
   row.published = release !== 'draft' && (primary === 'assignments' || sourcePublished);
   row.releaseAt = row.published && release === 'schedule' ? releaseAt : 0;
   row.deadlineAt = 0;
   row.dueDate = '';
   if (row.published) { validate('assignments', { ...row, worksheetUrl: row.worksheetUrl || '' }); validateSchedule(row); }
  }
  if (change.table === 'lessonNotes') {
   const originalNote=Array.isArray(sourceNote)?sourceNote.find(note=>note.id===row.copiedFrom):sourceNote;
   row.published = release === 'publish' && originalNote?.published === true;
   row.releaseAt = row.published && Number(originalNote?.releaseAt) > now ? Number(originalNote?.releaseAt) : 0;
  }
  return { ...change, row };
 });
}
