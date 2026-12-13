import React from 'react';
import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {emptyData} from '../src/domain';
import {syllabusQuizIds,validateSyllabusResources,syllabusDependencyLessons} from '../src/syllabus-resources';
import {lessonCopyPlan} from '../src/lesson-copy';
import {transferPublicationPlan} from '../src/transfer-publication';
import {SyllabusResourcesEditor} from '../src/SyllabusResourcesEditor';
import {grammarSyllabusRows} from '../src/jlpt-grammar';
import {LessonMedia} from '../src/LessonMedia';
import {AppContext} from '../src/store';
describe('Syllabus topic resources and transfers',()=>{
 const videos=[{id:'a',title:'Part 1',url:'https://youtu.be/abcdefghijk'},{id:'b',title:'Part 2',url:'https://youtu.be/lmnopqrstuv'}];
 it('accepts several recordings and quiz links and rejects accidental duplicates',()=>{
  expect(()=>validateSyllabusResources({id:'topic',syllabusRecordings:videos,syllabusQuizIds:['q1','q2']})).not.toThrow();
  expect(syllabusQuizIds({id:'t',quizId:'q1',syllabusQuizId:'q2',syllabusQuizIds:['q2','q3']})).toEqual(['q1','q2','q3']);
  expect(()=>validateSyllabusResources({id:'t',syllabusRecordings:[...videos,{...videos[0],id:'c'}]})).toThrow(/already/);
  expect(()=>validateSyllabusResources({id:'t',syllabusQuizIds:['q','q']})).toThrow();
  expect(()=>validateSyllabusResources({id:'t',syllabusRecordings:[{id:'x',title:'bad',url:'javascript:alert(1)'}]})).toThrow();
 });
 it('copies all topic resources and remaps quizzes and referenced lessons locally',()=>{
  const data=emptyData();data.courses=[{id:'n4',active:true},{id:'n5',active:true}];data.batches=[{id:'from',courseId:'n4',active:true},{id:'to',courseId:'n5',active:true}];
  const topic={id:'t',courseId:'n4',batchId:'from',title:'A topic',module:'Grammar',notes:'',recordingUrl:'',resourceUrl:'',published:true,visibility:'members',inSyllabus:true,syllabusRecordings:videos,syllabusVideoId:'v',syllabusNoteId:'n',syllabusQuizIds:['q1','q2']};
  data.lessons=[topic,{id:'v',title:'Linked video draft',courseId:'n4',batchId:'from',module:'Grammar',notes:'',resourceUrl:'',recordingUrl:videos[0].url,published:false},{id:'n',title:'Notes',courseId:'n4',batchId:'from',module:'Grammar',notes:'',resourceUrl:'',recordingUrl:'',hasManagedNotes:true,published:true}];
  data.assignments=['q1','q2'].map((id,index)=>({id,courseId:'n4',batchId:'from',lessonId:'',title:id,kind:'form',instructions:'Try this',worksheetUrl:'',maxMark:1,formQuestions:[{id:'question',label:'Write an answer',type:'short',required:true,options:[]}],published:index===0}));
  let l=0,q=0;const notes=[{id:'n',body:'Keep these notes',published:true}];
  const changes=lessonCopyPlan(topic,data,notes,[{courseId:'n5',batchId:'to'}],()=>`new-${++l}`,()=>`quiz-${++q}`);
  const copied=changes.find(c=>c.table==='lessons'&&c.row.copiedFrom==='t')!.row;
  expect(copied.syllabusRecordings).toEqual(videos);expect(copied.syllabusQuizIds).toEqual(['quiz-1','quiz-2']);
  expect(copied.syllabusVideoId).toBe(changes.find(c=>c.table==='lessons'&&c.row.copiedFrom==='v')!.row.id);expect(copied.syllabusNoteId).toBe(changes.find(c=>c.table==='lessons'&&c.row.copiedFrom==='n')!.row.id);
  expect(changes.filter(c=>c.table==='assignments').every(c=>c.row.lessonId===copied.id)).toBe(true);
  const published=transferPublicationPlan(changes,data,'lessons','publish',0,notes);
  expect(published.find(c=>c.row.copiedFrom==='v')!.row.published).toBe(false);
  expect(published.find(c=>c.table==='lessonNotes')!.row.published).toBe(true);
  expect(published.find(c=>c.table==='lessons'&&c.row.copiedFrom==='n')!.row.notesPublished).toBe(true);
  expect(published.find(c=>c.row.copiedFrom==='q2')!.row.published).toBe(false);
  expect(topic.syllabusVideoId).toBe('v');
  data.lessons.push({...topic,id:'existing',courseId:'n5',batchId:'to'});
  expect(()=>lessonCopyPlan(topic,data,notes,[{courseId:'n5',batchId:'to'}],()=>`x-${++l}`,()=>`y-${++q}`)).toThrow(/Confirm/);
 });
 it('stops on missing or cross-course resources instead of losing links',()=>{
  expect(()=>syllabusDependencyLessons(emptyData(),[{id:'a',courseId:'n4',syllabusVideoId:'missing'}],'')).toThrow(/could not be loaded/);
 });
 it('copies a complete 132-topic syllabus while retaining its chosen order',()=>{
  const data=emptyData();data.courses=[{id:'target',active:true}];data.batches=[{id:'destination',courseId:'target',active:true}];
  const topics=grammarSyllabusRows('N4').reverse().map((row,index)=>({...row,syllabusOrder:index+1}));let count=0;
  const changes=lessonCopyPlan(topics[0],data,[],[{courseId:'target',batchId:'destination'}],()=>`copy-${++count}`,()=>'', '',undefined,false,topics);
  const copies=changes.filter(change=>change.table==='lessons').map(change=>change.row);
  expect(copies).toHaveLength(132);expect(copies.map(row=>row.title)).toEqual(topics.map(row=>row.title));
  expect(copies.map(row=>row.syllabusOrder)).toEqual(Array.from({length:132},(_,index)=>index+1));
  expect(copies.every(row=>row.batchId==='destination'&&!row.published)).toBe(true);
 });
 it('offers several titled recordings and quiz links in the editor',()=>{
  const html=renderToStaticMarkup(<SyllabusResourcesEditor data={emptyData()} row={{id:'t',courseId:'n4',syllabusRecordings:videos,syllabusQuizIds:['q1','q2']}} onChange={()=>{}}/>);
  expect(html).toContain('Add another recording');expect(html).toContain('Part 1');expect(html).toContain('Part 2');expect(html).toContain('Quiz link 2');
 });
 it('plays embedded topic recordings without writing a separate lesson or progress record',()=>{
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:{teacher:true,uid:'teacher'}} as any}><LessonMedia mediaOnly lesson={{id:'topic__recording',title:'Second video',recordingUrl:videos[1].url}}/></AppContext.Provider>);
  expect(html).toContain('Play recording: Second video');expect(html).not.toContain('Add note under this video');expect(html).not.toContain('Mark recording complete');
 });
});
