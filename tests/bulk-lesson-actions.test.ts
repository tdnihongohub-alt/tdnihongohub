import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { bulkLessonCopyPlan,bulkLessonMoveBlocker } from '../src/bulk-lesson-actions';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'old',title:'2027 A/L',active:true},{id:'new',title:'2028 A/L',active:true}];
 data.batches=[{id:'source',courseId:'old',name:'Culture',active:true},{id:'target',courseId:'new',name:'Culture',active:true,learningLayout:'grouped'}];
 data.lessons=[{id:'first',courseId:'old',batchId:'source',title:'Food',sectionType:'topic',weekNumber:5,weekTitle:'Food culture',published:true,hasManagedNotes:true,quizId:'quiz'},{id:'second',courseId:'old',batchId:'source',title:'Seasons',sectionType:'topic',weekNumber:6,weekTitle:'Seasons',published:false}];
 data.assignments=[{id:'quiz',courseId:'old',batchId:'source',lessonId:'first',title:'Food quiz',kind:'form',published:true,deadlineAt:100}];
 return data;
}

describe('bulk lesson actions',()=>{
 it('copies selected lessons into their original topic numbers with linked quiz and notes as drafts',()=>{
  const data=fixture(),before=structuredClone(data);
  const changes=bulkLessonCopyPlan(data,data.lessons,[{id:'first',body:'日本語\n\nසිංහල',published:true,releaseAt:10}],'source','target');
  const lessons=changes.filter(c=>c.table==='lessons').map(c=>c.row);
  const quiz=changes.find(c=>c.table==='assignments')!.row;
  expect(lessons.map(l=>[l.title,l.weekNumber,l.weekTitle,l.published])).toEqual([['Food',5,'Food culture',false],['Seasons',6,'Seasons',false]]);
  expect(quiz).toMatchObject({courseId:'new',batchId:'target',lessonId:lessons[0].id,published:false,deadlineAt:0});
  expect(changes.find(c=>c.table==='lessonNotes')?.row).toMatchObject({id:lessons[0].id,published:false});
  expect(data).toEqual(before);
 });
 it('requires copying when selected lessons have published content or linked student work',()=>{
  const data=fixture();expect(bulkLessonMoveBlocker(data,data.lessons)).toContain('published');
  data.lessons[0].published=false;data.lessons[0].hasManagedNotes=false;
  expect(bulkLessonMoveBlocker(data,data.lessons)).toContain('linked');
  data.assignments=[];expect(bulkLessonMoveBlocker(data,data.lessons)).toBe('');
  data.progress=[{id:'p',lessonId:'second',uid:'u',complete:true}];expect(bulkLessonMoveBlocker(data,data.lessons)).toContain('student progress');
 });
});
