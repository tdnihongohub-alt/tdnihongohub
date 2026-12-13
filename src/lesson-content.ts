import { validateSyllabusResources } from './syllabus-resources';
import { sectionTypes } from './weekly-learning';
import { assignmentAppliesToBatch } from './assignment-audience';
import { safeLink, validate, youtubeId } from './domain';
import type { Data, Row, Table } from './domain';
import { assignmentForStudent, validateAssignmentBatch } from './assignment-audience';
import { assignmentReleased } from './assignment-scheduling';
import { isRecordingRemoved } from './recording-removal';
import { linkedSyllabusLesson } from './flashcards';

export function recordingThumbnail(lesson:Row){return isRecordingRemoved(lesson)?'':safeLink(lesson.thumbnailUrl||'')||(youtubeId(lesson.recordingUrl||'')?`https://i.ytimg.com/vi/${youtubeId(lesson.recordingUrl)}/hqdefault.jpg`:'');}
export function lessonQuiz(data:Data,lesson:Row,studentId:string,now=Date.now()){
 if(lesson.quizState==='coming_soon')return undefined;
 return data.assignments.find(a=>(lesson.quizId?a.id===lesson.quizId:a.lessonId===lesson.id)&&a.kind==='form'&&a.courseId===lesson.courseId&&a.formQuestions?.length>0&&assignmentReleased(a,now)&&assignmentForStudent(a,data,studentId));
}
export function lessonContentPlan(data:Data,lesson:Row,newQuiz?:Row,note?:Row):{table:Table;row:Row}[]{
 const row=validate('lessons',note?{...lesson,notes:'',hasManagedNotes:!!note.body.trim(),notesPublished:note.published,notesReleaseAt:note.releaseAt,noteCount:note.sections?.length||(note.body.trim()?1:0),notesUpdatedAt:new Date().toISOString()}:lesson) as Row;validateAssignmentBatch(row,data);
 if(row.weekNumber!==undefined&&(!Number.isInteger(Number(row.weekNumber))||Number(row.weekNumber)<1||Number(row.weekNumber)>520))throw Error('Choose a section number from 1 to 520.');
 if(row.sectionType!==undefined&&!sectionTypes.includes(row.sectionType))throw Error('Choose a valid section type.');
 if(row.subtopics!==undefined&&(!Array.isArray(row.subtopics)||row.subtopics.length>50||row.subtopics.some((topic:unknown)=>typeof topic!=='string'||topic.length>300)))throw Error('Use up to 50 subtopics, with up to 300 characters each.');
 if(row.tutes&&(!Array.isArray(row.tutes)||row.tutes.length>20||row.tutes.some((t:any)=>!t.id||!String(t.title||'').trim()||!safeLink(t.url||''))))throw Error('Each tute needs a title and a valid worksheet link (up to 20 tutes).');
 if(row.batchId&&row.visibility==='public')throw Error('Batch-specific lessons must use the Enrolled students audience.');
 validateSyllabusResources(row);
 if(row.inSyllabus!==undefined&&typeof row.inSyllabus!=='boolean')throw Error('Choose whether this topic belongs in the syllabus.');
 for(const [field,max] of [['syllabusReading',150],['syllabusRomaji',150],['syllabusMeaning',500],['syllabusMeaningEnglish',500]] as const)if(row[field]!==undefined&&(typeof row[field]!=='string'||row[field].length>max))throw Error(`Keep ${field} within ${max} characters.`);
 for(const field of ['syllabusNoteId','syllabusVideoId'])if(row[field]&&!linkedSyllabusLesson(row,field,[row,...data.lessons.filter(l=>l.id!==row.id)]))throw Error('Link syllabus resources from this course and module only.');
 for(const quizId of [...(row.syllabusQuizId?[row.syllabusQuizId]:[]),...(row.syllabusQuizIds||[])])if(!data.assignments.some(a=>a.id===quizId&&a.kind==='form'&&a.courseId===row.courseId&&(!row.batchId?!a.batchId:assignmentAppliesToBatch(a,row.batchId))))throw Error('Choose a syllabus quiz for this course and module.');
 if(row.recordingUrl&&!youtubeId(row.recordingUrl))throw Error('Paste a valid YouTube recording link, or leave it empty for Coming soon.');
 if(row.thumbnailUrl&&(!safeLink(row.thumbnailUrl)||!row.thumbnailUrl.startsWith('https://')))throw Error('Use an HTTPS image link for a custom thumbnail.');
 const changes:{table:Table;row:Row}[]=[];
 const decks=(data.flashcardDecks||[]).filter(d=>d.lessonId===row.id||!d.lessonId&&d.id===row.id);
 for(const deck of decks)if(deck.courseId!==row.courseId||deck.batchId!==(row.batchId||''))changes.push({table:'flashcardDecks',row:{...deck,courseId:row.courseId,batchId:row.batchId||''}});
 if(row.quizState==='linked'){
  const quiz=newQuiz?validate('assignments',newQuiz) as Row:data.assignments.find(a=>a.id===row.quizId);
  if(!quiz||quiz.id!==row.quizId||quiz.kind!=='form'||quiz.courseId!==row.courseId||row.batchId&&!assignmentAppliesToBatch(quiz,row.batchId))throw Error('Choose an interactive quiz for the same course and batch, or a shared course quiz.');
  if(newQuiz){validateAssignmentBatch(quiz,data);changes.push({table:'assignments',row:quiz});}
 }else if(row.quizState==='coming_soon')row.quizId='';
 changes.push({table:'lessons',row});
 if(note&&note.id!==lesson.id)throw Error('Notes must belong to this lesson.');
 if(note)changes.push({table:'lessonNotes',row:note});
 return changes;
}
