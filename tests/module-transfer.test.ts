import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { copyModulePlan } from '../src/module-transfer';

describe('whole module transfer',()=>{
 it('copies lessons, managed notes and quizzes as drafts without changing the original or student records',()=>{
  const data=emptyData();
  data.courses=[{id:'2027',title:'2027 A/L',active:true},{id:'2028',title:'2028 A/L',active:true}];
  data.batches=[{id:'source',name:'Culture',courseId:'2027',active:true,colour:'Teal'}];
  data.lessons=[{id:'lesson',courseId:'2027',batchId:'source',title:'Japanese food',weekNumber:5,weekTitle:'Food culture',hasManagedNotes:true,quizId:'quiz',published:true,recordingUrl:'https://youtu.be/example'}];
  data.assignments=[{id:'quiz',courseId:'2027',batchId:'source',lessonId:'lesson',title:'Food quiz',published:true,deadlineAt:100,releaseAt:10,kind:'form'}];
  data.enrollments=[{id:'student',studentId:'s',courseId:'2027',batchId:'source',status:'active'}];
  const before=structuredClone(data);
  const plan=copyModulePlan(data,data.batches[0],'2028','Culture 2028',[{id:'lesson',body:'日本語\n\nසිංහල',published:true,releaseAt:10}]);
  const module=plan.find(item=>item.table==='batches')!.row;
  const lesson=plan.find(item=>item.table==='lessons')!.row;
  const quiz=plan.find(item=>item.table==='assignments')!.row;
  const note=plan.find(item=>item.table==='lessonNotes')!.row;
  expect(module).toMatchObject({courseId:'2028',name:'Culture 2028',active:false,colour:'Teal'});
  expect(lesson).toMatchObject({courseId:'2028',batchId:module.id,published:false,weekNumber:5,weekTitle:'Food culture',quizId:quiz.id});
  expect(quiz).toMatchObject({courseId:'2028',batchId:module.id,lessonId:lesson.id,published:false,deadlineAt:0});
  expect(note).toMatchObject({id:lesson.id,published:false,body:'日本語\n\nසිංහල'});
  expect(data).toEqual(before);
  expect(plan.some(item=>['enrollments','payments','feeMonths','sessions'].includes(item.table))).toBe(false);
 });
});
