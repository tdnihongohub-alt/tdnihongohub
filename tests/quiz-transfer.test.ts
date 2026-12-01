import { describe, expect, it } from 'vitest';
import { emptyData } from '../src/domain';
import { quizCopyPlan } from '../src/quiz-transfer';

describe('copying a quiz to several destinations',()=>{
 it('creates separate hidden drafts in modules from different courses',()=>{
  const data=emptyData();data.courses=[{id:'a',active:true},{id:'b',active:true},{id:'c',active:true}];data.batches=[{id:'a1',courseId:'a',active:true},{id:'b1',courseId:'b',active:true}];
  const source={id:'original',courseId:'a',batchId:'a1',lessonId:'lesson-a',title:'Culture quiz',kind:'form',published:true,publicShare:true,formQuestions:[{id:'q1',label:'Question'}],practiceSeriesId:'series'};
  let number=0;const changes=quizCopyPlan(source,data,[{courseId:'a',batchId:'a1'},{courseId:'b',batchId:'b1'},{courseId:'b',batchId:'b1'},{courseId:'c',batchId:''}],()=>`copy-${++number}`);
  expect(changes).toHaveLength(3);
  expect(changes.map(change=>change.row.id)).toEqual(['copy-1','copy-2','copy-3']);
  expect(changes.map(change=>[change.row.courseId,change.row.batchId])).toEqual([['a','a1'],['b','b1'],['c','']]);
  for(const {row} of changes){expect(row).toMatchObject({title:'Culture quiz',kind:'form',published:false,publicShare:false,lessonId:''});expect(row.formQuestions).toHaveLength(1);expect(row.practiceSeriesId).toBeUndefined();}
  expect(source).toMatchObject({id:'original',published:true,publicShare:true,lessonId:'lesson-a'});
 });
 it('rejects an inactive or mismatched destination',()=>{
  const data=emptyData();data.courses=[{id:'a',active:true},{id:'b',active:false}];data.batches=[{id:'a1',courseId:'a',active:true}];
  expect(()=>quizCopyPlan({id:'q'},data,[],()=>'' )).toThrow('Choose at least one');
  expect(()=>quizCopyPlan({id:'q'},data,[{courseId:'a',batchId:'missing'}],()=>'' )).toThrow('module');
  expect(()=>quizCopyPlan({id:'q'},data,[{courseId:'b',batchId:''}],()=>'' )).toThrow('course');
  expect(()=>quizCopyPlan({id:'q'},data,[{courseId:'a',batchId:''},{courseId:'a',batchId:'a1'}],()=>'' )).toThrow('showing the activity twice');
 });
});
