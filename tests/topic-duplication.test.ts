import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { duplicateTopicPlan,topicDuplicateConflict,topicPublicationStatus } from '../src/topic-duplication';
import { learningTasks } from '../src/learning-tasks';
describe('complete topic duplication',()=>{
 function fixture(){
  const data=emptyData();
  data.batches=[{id:'old',courseId:'2027',active:true},{id:'next',courseId:'2028',active:true}];
  data.lessons=[{id:'recording',courseId:'2027',batchId:'old',title:'Recording',sectionType:'topic',weekTitle:'Japan',weekNumber:1,published:true,publicShare:true,recordingUrl:'https://youtu.be/abcdefghijk',quizId:'quiz',notes:'',hasManagedNotes:true,tutes:[{id:'pdf',title:'Worksheet',url:'https://example.com/a.pdf'}]},{id:'second',courseId:'2027',batchId:'old',title:'More practice',weekNumber:1,sectionType:'topic',notes:'Typed text'}];
  data.assignments=[{id:'quiz',courseId:'2027',batchId:'old',lessonId:'recording',title:'Quiz',published:true,publicShare:true,releaseAt:10,deadlineAt:100,dueDate:'2026-01-01',formQuestions:[{id:'q',label:'Question',type:'choice',options:['A','B'],correctOption:0}]},{id:'work',courseId:'2027',batchIds:['old','other'],batchId:'__multiple__',lessonId:'second',title:'Work',published:false,passage:'Text\n\nPassage',practiceSeriesId:'repeat'},{id:'private',courseId:'2027',batchId:'private',lessonId:'recording',title:'Private'}];
  return data;
 }
 it('copies recordings, notes and linked quizzes into one destination topic with new IDs and correct links',()=>{
  const data=fixture(),before=structuredClone(data);
  const plan=duplicateTopicPlan(data,data.lessons,[{id:'recording',body:'日本語\n\nසිංහල',published:true,releaseAt:50}],'old','next',2);
  const lessons=plan.filter(c=>c.table==='lessons').map(c=>c.row),assignments=plan.filter(c=>c.table==='assignments').map(c=>c.row);
  expect(lessons).toHaveLength(2);expect(assignments).toHaveLength(2);
  expect(lessons.every(l=>l.courseId==='2028'&&l.batchId==='next'&&l.weekNumber===2&&!l.published)).toBe(true);
  const quiz=assignments.find(a=>a.copiedFrom==='quiz')!;
  const recording=lessons.find(l=>l.copiedFrom==='recording')!;
  expect(recording.quizId).toBe(quiz.id);expect(quiz.lessonId).toBe(recording.id);
  expect(recording.publicShare).toBe(false);expect(quiz.publicShare).toBe(false);
  expect(quiz).toMatchObject({courseId:'2028',batchIds:['next'],releaseAt:0,deadlineAt:0,published:false});
  expect(quiz.formQuestions).toEqual(data.assignments[0].formQuestions);
  expect(plan.find(c=>c.table==='lessonNotes')?.row).toMatchObject({id:recording.id,body:'日本語\n\nසිංහල',published:false});
  expect(assignments.find(a=>a.copiedFrom==='work')?.practiceSeriesId).toBeUndefined();
  expect(data).toEqual(before);
  const next=emptyData();for(const change of plan)next[change.table].push(change.row);
  expect(learningTasks(next,'2028','next','',true).filter(t=>t.kind==='assignment').every(t=>lessons.some(l=>l.id===t.lessonId))).toBe(true);
  expect(plan.some(c=>['submissions','progress','taskProgress','payments'].includes(c.table))).toBe(false);
 });
 it('requires every managed note before allowing a copy',()=>{
  const data=fixture();expect(()=>duplicateTopicPlan(data,data.lessons,[],'old','next',1)).toThrow('note');
 });
 it('blocks an exact repeat and requires confirmation for a different category with the same number',()=>{
  const data=fixture(),notes=[{id:'recording',body:'Notes'}];
  const copy=duplicateTopicPlan(data,data.lessons,notes,'old','next',2);
  data.lessons.push(...copy.filter(change=>change.table==='lessons').map(change=>change.row));
  expect(topicDuplicateConflict(data,data.lessons.filter(l=>l.batchId==='old'),'next',2).same).toHaveLength(2);
  expect(()=>duplicateTopicPlan(data,data.lessons.filter(l=>l.batchId==='old'),notes,'old','next',2,true)).toThrow('already in');
  const other=fixture();other.lessons.push({id:'occupied',courseId:'2028',batchId:'next',title:'Other subject',sectionType:'topic',weekNumber:2});
  expect(topicDuplicateConflict(other,other.lessons.filter(l=>l.batchId==='old'),'next',2).occupied).toHaveLength(1);
  expect(()=>duplicateTopicPlan(other,other.lessons.filter(l=>l.batchId==='old'),notes,'old','next',2)).toThrow('Confirm');
  expect(duplicateTopicPlan(other,other.lessons.filter(l=>l.batchId==='old'),notes,'old','next',2,true).some(change=>change.table==='lessons')).toBe(true);
 });
 it('reports when a category and all its linked work are published',()=>{
  const data=fixture();
  expect(topicPublicationStatus(data,data.lessons,'old')).toBe('partial');
  data.lessons[1].published=true;data.assignments.find(a=>a.id==='work')!.published=true;
  expect(topicPublicationStatus(data,data.lessons,'old')).toBe('published');
 });
});

