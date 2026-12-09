import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { modulePerformance,performanceBand,studentModulePerformance } from '../src/module-performance';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'al',title:'A/L',access:'free',published:true,active:true}];
 data.batches=[{id:'paper',courseId:'al',name:'Paper class',access:'paid',active:true}];
 data.students=[{id:'student',fullName:'Aiko',active:true},{id:'other',fullName:'Bimala',active:true}];
 data.enrollments=[{id:'enrol',studentId:'student',courseId:'al',batchId:'paper',status:'active'}];
 data.studentLinks=[{id:'account',studentId:'student'}];
 data.lessons=[{id:'lesson',courseId:'al',batchId:'paper',title:'Lesson',published:true,recordingUrl:'https://youtu.be/abcdefghijk'}];
 data.assignments=[
  {id:'homework',courseId:'al',batchId:'paper',title:'Homework',kind:'assignment',published:true,releaseAt:0},
  {id:'quiz',courseId:'al',batchId:'paper',title:'Quiz',kind:'form',autoGrade:true,published:true,releaseAt:0,formQuestions:[{id:'one',label:'Question',type:'choice',required:true,options:['Yes','No'],correctOption:0},{id:'two',label:'Question 2',type:'choice',required:true,options:['Yes','No'],correctOption:1}]},
 ];
 data.attendance=[{id:'present',studentId:'student',batchId:'paper',date:'2026-12-01',status:'Present'}];
 return data;
}

describe('module badge methodology',()=>{
 it('uses exact A/B/C/S/I boundaries',()=>{
  expect([0,44,45,54,55,64,65,74,75,100].map(performanceBand)).toEqual(['I','I','S','S','C','C','B','B','A','A']);
 });
 it('combines lesson ticks, attendance, submitted homework and actual quiz marks',()=>{
  const data=fixture();
  expect(modulePerformance(data,'student','paper')?.percent).toBe(25);
  data.taskProgress=[{id:'tick',uid:'account',batchId:'paper',taskId:'recording:lesson',complete:true}];
  data.submissions=[{id:'h',studentId:'student',assignmentId:'homework',status:'submitted'},{id:'q',studentId:'student',assignmentId:'quiz',status:'submitted',formAnswers:{one:'Yes',two:'Yes'}}];
  const result=modulePerformance(data,'student','paper')!;
  expect(result.percent).toBe(88);
  expect(result.band).toBe('A');
  expect(result.sections.map(section=>section.percent)).toEqual([100,100,100,50]);
  expect(result.sections[3].detail).toContain('1 graded');
 });
 it('never counts an assignment tick as a submitted homework or a private paid module for an unassigned student',()=>{
  const data=fixture();
  data.taskProgress=[{id:'false-homework',uid:'account',batchId:'paper',taskId:'assignment:homework',complete:true}];
  const own=modulePerformance(data,'student','paper')!;
  expect(own.sections.find(part=>part.key==='homework')?.percent).toBe(0);
  expect(modulePerformance(data,'other','paper')).toBeNull();
  expect(studentModulePerformance(data,'other')).toEqual([]);
 });
 it('uses participation credit while a manually marked quiz waits for teacher review',()=>{
  const data=fixture();data.assignments[1]={...data.assignments[1],autoGrade:false};
  data.submissions=[{id:'q',studentId:'student',assignmentId:'quiz',status:'submitted'}];
  expect(modulePerformance(data,'student','paper')?.sections.find(part=>part.key==='quizzes')?.percent).toBe(50);
  data.submissions[0]={...data.submissions[0],status:'reviewed',mark:8};data.assignments[1].maxMark=10;
  expect(modulePerformance(data,'student','paper')?.sections.find(part=>part.key==='quizzes')?.percent).toBe(80);
 });
 it('uses a teacher-reviewed mark over a quiz answer key that may have changed later',()=>{
  const data=fixture();data.assignments[1].maxMark=10;
  data.submissions=[{id:'q',studentId:'student',assignmentId:'quiz',status:'reviewed',mark:6,formAnswers:{one:'Yes',two:'No'}}];
  expect(modulePerformance(data,'student','paper')?.sections.find(part=>part.key==='quizzes')?.percent).toBe(60);
 });
});
