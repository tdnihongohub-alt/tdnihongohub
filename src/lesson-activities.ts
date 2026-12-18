import type { Row } from './domain';
export function lessonQuizIds(lesson:Row):string[]{return [...new Set([...(Array.isArray(lesson.quizIds)?lesson.quizIds:[]),...(lesson.quizId?[lesson.quizId]:[])])];}
export function lessonHomeworkIds(lesson:Row):string[]{return [...new Set(Array.isArray(lesson.homeworkIds)?lesson.homeworkIds:[])];}
export const lessonActivityIds=(lesson:Row)=>[...lessonQuizIds(lesson),...lessonHomeworkIds(lesson)];

export function detachedLessonActivity(lesson:Row,id:string):Partial<Row>{
 const patch:Partial<Row>={};
 if(lessonQuizIds(lesson).includes(id)){
  const remaining=lessonQuizIds(lesson).filter(value=>value!==id);
  patch.quizId=remaining[0]||'';patch.quizState=remaining.length?'linked':'coming_soon';
  if(Array.isArray(lesson.quizIds))patch.quizIds=remaining;
 }
 if(lessonHomeworkIds(lesson).includes(id))patch.homeworkIds=lessonHomeworkIds(lesson).filter(value=>value!==id);
 if(lesson.syllabusQuizId===id)patch.syllabusQuizId='';
 if(lesson.syllabusQuizIds?.includes(id))patch.syllabusQuizIds=lesson.syllabusQuizIds.filter((value:string)=>value!==id);
 return patch;
}
