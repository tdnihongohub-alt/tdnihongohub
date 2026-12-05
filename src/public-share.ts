import type { Row } from './domain';
import { assignmentReleased, usesQuestionResponses } from './assignment-scheduling';

export function publicLessonReady(lesson:Row | null | undefined){
 return !!lesson?.published && lesson.publicPaid!==true && (lesson.publicFree===true || lesson.publicShare===true || (lesson.visibility==='public' && !lesson.batchId));
}

export function publicQuizReady(assignment:Row | null | undefined,now=Date.now()){
 return (assignment?.publicFree===true||assignment?.publicShare===true) && assignment.publicPaid!==true && (usesQuestionResponses(assignment)||assignment.publicFree===true&&assignment.kind==='assignment') && assignmentReleased(assignment,now);
}

export function studentAssignmentPath(id:string){
 return `/student/assignments?assignment=${encodeURIComponent(id)}`;
}

export function studentLessonPath(lesson:Row){
 return `/student/course/${encodeURIComponent(lesson.courseId)}?${lesson.batchId?`batch=${encodeURIComponent(lesson.batchId)}&`:''}lesson=${encodeURIComponent(lesson.id)}`;
}

export function legacySharedPath(pathname:string,search:string){
 const params=new URLSearchParams(search);
 if(pathname==='/student/assignments'&&params.get('assignment'))return `/share/quiz/${encodeURIComponent(params.get('assignment')!)}`;
 if(/^\/student\/course\/[^/]+$/.test(pathname)&&params.get('lesson'))return `/share/lesson/${encodeURIComponent(params.get('lesson')!)}`;
 return '';
}
