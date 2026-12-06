import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter,Routes,Route } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { numberCards,validateCards,kanjiOptions,flashcardPlan,practiceAnswer,practiceSeconds,linkedSyllabusLesson } from '../src/flashcards';
import { FlashcardEditor } from '../src/KanjiFlashcards';
import { WeeklyClass } from '../src/WeeklyClass';
import { Syllabus } from '../src/Syllabus';
import { lessonCopyPlan } from '../src/lesson-copy';
import { lessonContentPlan } from '../src/lesson-content';
import { transferPublicationPlan } from '../src/transfer-publication';
import { learningTasks,taskDone } from '../src/learning-tasks';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'al',title:'A/L',access:'free',active:true,published:true},{id:'n4',title:'N4',active:true}];
 data.batches=[{id:'kanji',courseId:'al',name:'Kanji',access:'paid',active:true},{id:'n4kanji',courseId:'n4',name:'N4 Kanji',active:true}];
 data.students=[{id:'s',active:true}];
 data.lessons=[{id:'numbers',title:'Lesson 1 · Numbers',courseId:'al',batchId:'kanji',weekNumber:1,module:'Kanji',published:true,visibility:'members',notes:'Keep this note.',resourceUrl:'',recordingUrl:'',inSyllabus:true,syllabusReading:'すうじ',syllabusMeaning:'ඉලක්කම්'}];
 return data;
}
describe('lesson kanji flashcards',()=>{
 it('counts published flashcards as a lesson task and respects the student’s tick',()=>{
  const data=fixture();data.enrollments=[{id:'s_kanji',studentId:'s',courseId:'al',batchId:'kanji',status:'active'}];
  expect(learningTasks(data,'al','kanji','s').some(t=>t.kind==='flashcards')).toBe(false);
  data.lessons[0].hasFlashcards=true;
  const task=learningTasks(data,'al','kanji','s').find(t=>t.kind==='flashcards')!;
  expect(task).toMatchObject({recordId:'numbers',kind:'flashcards'});
  expect(taskDone(data,'u','s',task)).toBe(false);
  data.taskProgress=[{id:'tick',uid:'u',taskId:task.id,batchId:'kanji',complete:true}];
  expect(taskDone(data,'u','s',task)).toBe(true);
 });
 it('provides a complete editable Sinhala/Japanese number starter',()=>{
  expect(validateCards(numberCards)).toHaveLength(10);
  expect(numberCards[3]).toMatchObject({kanji:'四',hiragana:'よん',meaning:'හතර'});
  expect(()=>validateCards([{...numberCards[0],meaning:''}])).toThrow('Sinhala meaning');
  expect(validateCards([{...numberCards[0],meaning:''}],true)).toHaveLength(1);
 });
 it('offers unique choices including the correct kanji and avoids ambiguous readings',()=>{
  const cards=[...numberCards,{id:'alt',kanji:'市',hiragana:'いち',meaning:'නගරය'}];
  for(let n=0;n<20;n++){
   const options=kanjiOptions(cards,cards[0],Math.random,'hiragana');
   expect(options).toHaveLength(4);expect(new Set(options).size).toBe(4);expect(options).toContain('一');expect(options).not.toContain('市');
  }
  expect(kanjiOptions([cards[0]],cards[0])).toEqual(['一']);
 });
 it('marks late clicks and timeouts incorrect, and checks answers immediately',()=>{
  expect(practiceAnswer(numberCards[0],'一',10000,9999).correct).toBe(true);
  expect(practiceAnswer(numberCards[0],'二',10000,9999).correct).toBe(false);
  expect(practiceAnswer(numberCards[0],'一',10000,10000)).toMatchObject({answer:null,correct:false});
  expect(practiceAnswer(numberCards[0],'一',0,100000).correct).toBe(true);
  expect(practiceSeconds(10000,8500)).toBe(2);expect(practiceSeconds(10000,11000)).toBe(0);
 });
 it('saves draft cards separately and preserves the lesson notes and publication',()=>{
  const data=fixture(),before=structuredClone(data.lessons[0]);
  const plan=flashcardPlan(data,before,{id:before.id,cards:numberCards,secondsPerCard:15,title:'Numbers',published:false});
  expect(plan[0]).toMatchObject({table:'flashcardDecks',row:{id:'numbers',lessonId:'numbers',courseId:'al',batchId:'kanji',published:false}});
  expect(plan[1].row).toMatchObject({notes:'Keep this note.',published:true,hasFlashcards:false});
  expect(plan[1].row.cards).toBeUndefined();expect(data.lessons[0]).toEqual(before);
  expect(()=>flashcardPlan(data,before,{id:before.id,cards:numberCards,secondsPerCard:121,published:true})).toThrow('0–120');
 });
 it('copies flashcards as drafts with their lesson and publishes only on the chosen action',()=>{
  const data=fixture(),lesson=data.lessons[0];
  const plan=flashcardPlan(data,lesson,{id:lesson.id,cards:numberCards,secondsPerCard:10,published:true});
  data.flashcardDecks=[plan[0].row];data.lessons=[plan[1].row];
  const copied=lessonCopyPlan(data.lessons[0],data,null,[{courseId:'n4',batchId:'n4kanji'}],()=> 'copy',()=> 'quiz');
  const deck=copied.find(c=>c.table==='flashcardDecks')!.row;
  expect(deck).toMatchObject({id:'copy',lessonId:'copy',courseId:'n4',batchId:'n4kanji',published:false,cards:numberCards});
  expect(transferPublicationPlan(copied,data,'lessons','draft').find(c=>c.table==='flashcardDecks')?.row.published).toBe(false);
  const published=transferPublicationPlan(copied,data,'lessons','publish');
  expect(published.find(c=>c.table==='flashcardDecks')?.row.published).toBe(true);
  expect(published.find(c=>c.table==='lessons')?.row.hasFlashcards).toBe(true);
 });
 it('shows creation controls and the numbers starter inside the lesson editor',()=>{
  const data=fixture();const html=renderToStaticMarkup(<AppContext.Provider value={{data} as any}><FlashcardEditor lesson={data.lessons[0]} onClose={()=>{}}/></AppContext.Provider>);
  expect(html).toContain('numbers 1–10 starter');expect(html).toContain('Save draft');expect(html).toContain('Seconds per practice question');
 });
});
describe('linked syllabus topics',()=>{
 it('shows searchable readings and meanings with topic links',()=>{
  const data=fixture();const html=renderToStaticMarkup(<AppContext.Provider value={{data} as any}><MemoryRouter><Syllabus lessons={data.lessons} teacher batchId="kanji" onCreate={()=>{}} onEdit={()=>{}} onQuiz={()=>{}} onFlashcards={()=>{}}/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Syllabus &amp; lesson links');expect(html).toContain('すうじ');expect(html).toContain('ඉලක්කම්');expect(html).toContain('Add syllabus topic');
 });
 it('rejects links to another course or paid sibling module',()=>{
  const data=fixture(),lesson=data.lessons[0];
  data.lessons.push({...lesson,id:'private',batchId:'paper'});
  expect(linkedSyllabusLesson({...lesson,syllabusNoteId:'private'},'syllabusNoteId',data.lessons)).toBeUndefined();
  expect(()=>lessonContentPlan(data,{...lesson,syllabusNoteId:'private'})).toThrow('this course and module');
  expect(linkedSyllabusLesson(lesson,'syllabusNoteId',data.lessons)?.id).toBe(lesson.id);
 });
 it('keeps the syllabus and flashcards inside the paid module access check',()=>{
  const data=fixture();data.lessons[0].hasFlashcards=true;data.courseAccess=[{id:'s_al',studentId:'s',courseId:'al',active:true,membership:true}];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid:'u',verified:true},studentId:'s'} as any}><MemoryRouter initialEntries={['/student/course/al?batch=kanji&tab=syllabus']}><Routes><Route path="/student/course/:id" element={<WeeklyClass/>}/></Routes></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('TEACHER ASSIGNED');expect(html).not.toContain('Keep this note.');expect(html).not.toContain('すうじ');expect(html).not.toContain('Practise cards');
 });
});
