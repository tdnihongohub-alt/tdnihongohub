import type { Data, Row, Table } from './domain';

type Change={table:Table;row:Row};
const relevant:Partial<Record<Table,string[]>>={
 lessons:['title','recordingUrl','recordingTitle','recordingDescription','resourceUrl','tutes','notesPublished','notesReleaseAt','notesUpdatedAt','visibility','hasFlashcards','flashcardUpdatedAt','inSyllabus','syllabusReading','syllabusMeaning','syllabusNoteId','syllabusQuizId','syllabusVideoId','syllabusRecordings','syllabusQuizIds'],
 assignments:['title','kind','instructions','passage','worksheetUrl','formQuestions','releaseAt','deadlineAt'],
};
const content=(row:Row,fields:string[])=>JSON.stringify(fields.map(field=>row[field]??null));

export function stampPublishedContent(data:Data,changes:Change[],at=new Date().toISOString()):Change[]{
 return changes.map(change=>{
  const fields=relevant[change.table];if(!fields||change.row.published!==true)return change;
  const previous=data[change.table].find(row=>row.id===change.row.id);
  const firstPublication=!previous?.published;
  const changed=firstPublication||content(previous!,fields)!==content(change.row,fields);
  if(!changed)return change;
  return {table:change.table,row:{...change.row,publishedAt:change.row.publishedAt||previous?.publishedAt||at,contentUpdatedAt:at}};
 });
}
