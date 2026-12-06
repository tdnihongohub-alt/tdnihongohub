import type { Data,Row } from '../src/domain';
import { isPublicCourse,isPublicModule,isPublicLearning } from '../src/public-learning-access';
import { publicCopy } from '../src/shared-offline';
import { assignmentReleased } from '../src/assignment-scheduling';
import type { HostedLearning } from '../src/hosted-learning';
const pick=(row:Row,fields:string[])=>Object.fromEntries(['id',...fields].filter(k=>row[k]!==undefined).map(k=>[k,row[k]])) as Row;
/** Fail closed: never serialize teacher/student data, paid rows, drafts or future releases. */
export function publicLearningExport(data:Data,now=Date.now()):HostedLearning{
 const courses=data.courses.filter(isPublicCourse).map(c=>pick(c,['title','category','access','monthlyFee','published','active','deleted']));
 const scope={courses,batches:data.batches};
 const batches=data.batches.filter(b=>isPublicModule(scope,b)).map(b=>pick(b,['name','courseId','active','access','monthlyFee','colour','learningLayout']));
 const safe={courses,batches};
 const lessons:Row[]=[],lessonNotes:Row[]=[];
 for(const row of data.lessons.filter(l=>l.published===true&&isPublicLearning(safe,l))){
  const copy=publicCopy('lesson',{...row,publicFree:true},data.lessonNotes.find(n=>n.id===row.id)||null,now);
  if(!copy)continue;
  lessons.push({...copy.record,...pick(row,['hostingOnly','batchIds','weekNumber','weekTitle','sectionType','subtopics','hasFlashcards','flashcardSets','flashcardCount','notesPublished','notesReleaseAt','recordingHiddenInBatches','recordingState'])});
  if(copy.note)lessonNotes.push(copy.note);
 }
 const assignments=data.assignments.filter(a=>assignmentReleased(a,now)&&isPublicLearning(safe,a)).flatMap(a=>{const copy=publicCopy('quiz',{...a,publicFree:true},null,now);return copy?[{...copy.record,...pick(a,['hostingOnly','batchIds','lessonId','weekNumber','weekTitle','sectionType'])}]:[];});
 const flashcardDecks=data.flashcardDecks.filter(d=>d.published===true&&isPublicLearning(safe,d)&&lessons.some(l=>l.id===d.lessonId)).flatMap(d=>{const copy=publicCopy('flashcards',{...d,publicFree:true},null,now);return copy?[copy.record]:[];});
 for(const lesson of lessons){const decks=flashcardDecks.filter(d=>d.lessonId===lesson.id);lesson.flashcardSets=decks.map(d=>({id:d.id,title:d.title,count:d.cards.length,published:true}));lesson.hasFlashcards=decks.length>0;lesson.flashcardCount=decks.reduce((n,d)=>n+d.cards.length,0);}
 return {version:1,publishedAt:new Date(now).toISOString(),courses,batches,lessons,assignments,lessonNotes,flashcardDecks};
}
