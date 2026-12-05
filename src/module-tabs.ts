import type { Data,Row } from './domain';
import type { LearningTask } from './learning-tasks';
export function populatedModuleTabs(data:Data,courseId:string,batchId:string,lessons:Row[],tasks:LearningTask[],studentId:string){
 const tabs:string[]=[];
 if(lessons.length||tasks.some(t=>t.kind!=='assignment'))tabs.push('weeks');
 if(tasks.some(t=>t.kind==='recording'))tabs.push('recordings');
 if(tasks.some(t=>t.kind==='assignment'&&t.row.kind!=='form'))tabs.push('assignments');
 if(tasks.some(t=>t.kind==='assignment'&&t.row.kind==='form'))tabs.push('quizzes');
 if(tasks.some(t=>t.kind==='notes'||t.kind==='material'))tabs.push('tutes');
 if(lessons.some(l=>l.syllabusReading||l.syllabusMeaning||l.syllabusRomaji||l.syllabusNoteId||l.syllabusQuizId||l.syllabusVideoId))tabs.push('syllabus');
 if(tasks.some(t=>t.kind==='flashcards'))tabs.push('flashcards');
 if(data.announcements.some(a=>a.courseId===courseId&&(!a.batchId||a.batchId===batchId)))tabs.push('announcements');
 if(batchId&&data.sessions.some(s=>s.batchId===batchId&&s.status!=='cancelled'))tabs.push('schedule');
 if(batchId&&studentId&&data.attendance.some(a=>a.batchId===batchId&&a.studentId===studentId))tabs.push('attendance');
 return tabs;
}
