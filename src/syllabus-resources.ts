import { lessonQuizIds } from './lesson-activities';
import type { Data,Row } from './domain';
import { youtubeId } from './domain';
export const syllabusQuizIds=(row:Row):string[]=>[...new Set([...lessonQuizIds(row),row.syllabusQuizId,...(row.syllabusQuizIds||[])].filter(Boolean))];
export function validateSyllabusResources(row:Row){
 if(row.syllabusRecordings!==undefined){
  if(!Array.isArray(row.syllabusRecordings)||row.syllabusRecordings.length>20)throw Error('Add up to 20 additional recordings per topic.');
  const ids=new Set<string>(),videos=new Set<string>();
  for(const item of row.syllabusRecordings){
   const video=youtubeId(item?.url||'');
   if(!item?.id||typeof item.id!=='string'||ids.has(item.id)||typeof item.title!=='string'||!item.title.trim()||item.title.length>160||!video)throw Error('Each additional recording needs a unique ID, title and valid YouTube link.');
   if(videos.has(video)||video===youtubeId(row.recordingUrl||''))throw Error('This recording is already attached to the topic.');
   ids.add(item.id);videos.add(video);
  }
 }
 if(row.syllabusQuizIds!==undefined&&(!Array.isArray(row.syllabusQuizIds)||row.syllabusQuizIds.length>30||row.syllabusQuizIds.some((id:unknown)=>typeof id!=='string'||!id)||new Set(row.syllabusQuizIds).size!==row.syllabusQuizIds.length))throw Error('Choose up to 30 different quizzes per topic.');
}
/** Copy referenced notes/videos with the topic so destination links remain local. */
export function syllabusDependencyLessons(data:Data,sources:Row[],sourceBatchId:string){
 const found=new Map(sources.map(row=>[row.id,row]));
 for(const row of found.values())for(const field of ['syllabusNoteId','syllabusVideoId']){
  if(!row[field]||found.has(row[field]))continue;
  const linked=data.lessons.find(item=>item.id===row[field]&&item.courseId===row.courseId&&(!item.batchId||item.batchId===sourceBatchId));
  if(!linked)throw Error('A linked syllabus resource could not be loaded. Refresh before copying this topic.');
  found.set(linked.id,linked);
 }
 return [...found.values()];
}
