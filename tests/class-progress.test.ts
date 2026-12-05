import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { classProgress } from '../src/class-progress';
import { teacherDashboard } from '../src/teacher-dashboard-model';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'al',title:'A/L'}];
 data.batches=[{id:'culture',courseId:'al',name:'Japanese Culture',active:true}];
 data.students=[{id:'one',fullName:'Aiko',active:true},{id:'two',fullName:'Bimala',active:true}];
 data.enrollments=[{id:'one-culture',studentId:'one',courseId:'al',batchId:'culture',status:'active'},{id:'two-culture',studentId:'two',courseId:'al',batchId:'culture',status:'active'}];
 data.studentLinks=[{id:'uid-one',studentId:'one'}];
 data.lessons=[{id:'lesson',courseId:'al',batchId:'culture',title:'Japan basics',published:true,recordingUrl:'https://youtu.be/abcdefghijk'}];
 data.assignments=[{id:'quiz',courseId:'al',batchId:'culture',lessonId:'lesson',title:'Japan basics quiz',kind:'form',autoGrade:true,published:true,releaseAt:0,formQuestions:[{id:'q1',label:'Question',type:'choice',required:true,options:['A','B'],correctOption:0}]}];
 data.taskProgress=[{id:'one-video',uid:'uid-one',batchId:'culture',taskId:'recording:lesson',complete:true}];
 data.submissions=[{id:'attempt',studentId:'one',assignmentId:'quiz',status:'submitted',submittedAt:'2026-11-29T08:00:00.000Z',formAnswers:{q1:'A'}}];
 return data;
}
describe('class progress and quiz notifications',()=>{
 it('shows each enrolled student’s own published activity and quiz progress',()=>{
  const rows=classProgress(fixture(),'culture',Date.parse('2026-11-29T10:00:00Z'));
  expect(rows.map(row=>[row.student.fullName,row.complete,row.activities,row.quizzesComplete,row.quizzes,row.percent])).toEqual([['Aiko',2,2,1,1,100],['Bimala',0,2,0,1,0]]);
  expect(rows[0].latestQuizAt).toBe('2026-11-29T08:00:00.000Z');expect(rows[1].latestQuizAt).toBe('');
 });
 it('puts a completed quiz in the teacher notification queue without treating it as homework to review',()=>{
  const queue=teacherDashboard(fixture(),Date.parse('2026-11-29T10:00:00Z')).queue;
  expect(queue.filter(item=>item.kind==='quiz')).toHaveLength(1);
  expect(queue.find(item=>item.kind==='quiz')).toMatchObject({title:'Quiz completed · Aiko',to:'/teacher/lessons?view=submissions&review=attempt'});
  expect(queue.some(item=>item.kind==='homework')).toBe(false);
 });
});
