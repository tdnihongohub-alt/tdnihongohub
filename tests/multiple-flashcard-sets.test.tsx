import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter,Routes,Route } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import type { Data,Row,Table } from '../src/domain';
import { flashcardPlan,lessonFlashcardSets,numberCards } from '../src/flashcards';
import { learningTasks,taskDone } from '../src/learning-tasks';
import { lessonCopyPlan } from '../src/lesson-copy';
import { transferPublicationPlan } from '../src/transfer-publication';
import { resourceSectionKey,linkedResourceSection,sectionResourceOptions } from '../src/section-resources';
import { SectionResourcePicker } from '../src/SectionResourcePicker';
import { AppContext } from '../src/store';
import { WeeklyClass } from '../src/WeeklyClass';

function fixture(){
 const d=emptyData();d.courses=[{id:'al',title:'A/L',active:true,access:'free',published:true}];d.batches=[{id:'b',name:'Kanji',courseId:'al',access:'paid',active:true},{id:'next',name:'Next module',courseId:'al',active:true}];
 d.students=[{id:'s',active:true}];d.enrollments=[{id:'s_b',studentId:'s',courseId:'al',batchId:'b',status:'active'}];d.courseAccess=[{id:'s_al',studentId:'s',courseId:'al',active:true}];
 d.lessons=[{id:'l',title:'FlashCards',courseId:'al',batchId:'b',sectionType:'category',weekNumber:1,weekTitle:'FlashCards',module:'Kanji',notes:'',recordingUrl:'',resourceUrl:'',published:true,visibility:'members'}];return d;
}
function apply(d:Data,changes:{table:Table;row:Row}[]){for(const c of changes)d[c.table]=[...d[c.table].filter(r=>r.id!==c.row.id),c.row];}
function add(d:Data,id:string,title:string,published=true){apply(d,flashcardPlan(d,d.lessons[0],{id,title,cards:numberCards.slice(0,5),secondsPerCard:15,published}));}

describe('several named flashcard sets on one lesson',()=>{
 it('keeps each set and title instead of replacing the first',()=>{
  const d=fixture();add(d,'l','Numbers');const original=structuredClone(d.flashcardDecks[0]);add(d,'words','Five useful words');
  expect(d.flashcardDecks).toHaveLength(2);expect(d.flashcardDecks.find(s=>s.id==='l')).toEqual(original);
  expect(lessonFlashcardSets(d,d.lessons[0]).map(s=>s.title)).toEqual(['Numbers','Five useful words']);
  expect(learningTasks(d,'al','b','s').filter(t=>t.kind==='flashcards').map(t=>t.title)).toEqual(['Numbers','Five useful words']);
 });
 it('edits or unpublishes one set while preserving its siblings',()=>{
  const d=fixture();add(d,'l','Numbers');add(d,'words','Five words');const sibling=structuredClone(d.flashcardDecks.find(s=>s.id==='words'));
  add(d,'l','Renamed numbers',false);
  expect(d.flashcardDecks.find(s=>s.id==='words')).toEqual(sibling);
  expect(d.lessons[0].hasFlashcards).toBe(true);expect(d.lessons[0].flashcardSets.map((s:Row)=>s.title)).toEqual(['Five words']);
  expect(lessonFlashcardSets(d,d.lessons[0],true)).toHaveLength(2);
 });
 it('keeps a separate completion tick per set, including an existing legacy tick',()=>{
  const d=fixture();add(d,'l','Numbers');add(d,'words','Five words');
  const tasks=learningTasks(d,'al','b','s');d.taskProgress=[{id:'legacy-tick',uid:'u',batchId:'b',taskId:'flashcards:l',complete:true}];
  d.progress=[{id:'old-lesson',uid:'u',lessonId:'l',complete:true}];
  expect(taskDone(d,'u','s',tasks.find(t=>t.flashcardId==='l')!)).toBe(true);
  expect(taskDone(d,'u','s',tasks.find(t=>t.flashcardId==='words')!)).toBe(false);
 });
 it('copies all attached sets with independent IDs and correct destination lesson links',()=>{
  const d=fixture();add(d,'l','Numbers');add(d,'words','Five words');
  const plan=lessonCopyPlan(d.lessons[0],d,null,[{courseId:'al',batchId:'next'}],()=> 'copy',()=> 'q');
  const sets=plan.filter(c=>c.table==='flashcardDecks');expect(sets).toHaveLength(2);expect(new Set(sets.map(c=>c.row.id)).size).toBe(2);
  expect(sets.every(c=>c.row.lessonId==='copy'&&c.row.batchId==='next'&&!c.row.published)).toBe(true);
  const published=transferPublicationPlan(plan,d,'lessons','publish');
  expect(published.find(c=>c.table==='lessons')?.row.flashcardSets.map((s:Row)=>s.title)).toEqual(['Numbers','Five words']);
 });
 it('uses custom titles and progress ticks in the actual student lesson view',()=>{
  const d=fixture();add(d,'l','Numbers');add(d,'words','Five words');
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:d,identity:{uid:'u',verified:true},studentId:'s'} as any}><MemoryRouter initialEntries={['/student/course/al?batch=b']}><Routes><Route path="/student/course/:id" element={<WeeklyClass/>}/></Routes></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Complete Numbers');expect(html).toContain('Complete Five words');expect(html).not.toContain('Kanji flashcards · FlashCards');
 });
});

describe('section-first lesson resource choices',()=>{
 function resources(){const d=fixture(),current=d.lessons[0];d.lessons.push({...current,id:'video1',title:'Related home video',recordingTitle:'Traditional home',recordingUrl:'https://youtu.be/abcdefghijk',hasManagedNotes:true},{...current,id:'other',title:'Unrelated festival',weekNumber:2,recordingUrl:'https://youtu.be/abcdefghijl',hasManagedNotes:true},{...current,id:'sibling',title:'Other paid module',batchId:'next',recordingUrl:'https://youtu.be/abcdefghijm',hasManagedNotes:true},{...current,id:'empty',title:'Empty placeholder'});d.assignments=[{id:'q1',title:'Home quiz',kind:'form',courseId:'al',batchId:'b',lessonId:'video1'},{id:'q2',title:'Festival quiz',kind:'form',courseId:'al',batchId:'b',lessonId:'other'}];return d;}
 it('starts on the current category and lists only related resource titles',()=>{
  const d=resources(),current=d.lessons[0],section=resourceSectionKey(current);
  expect(linkedResourceSection(d,current,'quiz','')).toBe(section);
  expect(sectionResourceOptions(d,current,'video',section).map(o=>o.label)).toEqual(['Traditional home']);
  expect(sectionResourceOptions(d,current,'notes',section).map(o=>o.value)).toEqual(['video1']);
  expect(sectionResourceOptions(d,current,'quiz',section).map(o=>o.value)).toEqual(['q1']);
 });
 it('allows choosing another category without exposing the paid sibling module',()=>{
  const d=resources(),current=d.lessons[0],section=resourceSectionKey(d.lessons.find(l=>l.id==='other')!);
  expect(sectionResourceOptions(d,current,'video',section).map(o=>o.value)).toEqual(['other']);
  expect(linkedResourceSection(d,current,'video','other')).toBe(section);
  expect(sectionResourceOptions(d,current,'video',section).some(o=>o.value==='sibling')).toBe(false);
 });
 it('renders the two steps without listing unrelated videos in the resource dropdown',()=>{
  const d=resources();const html=renderToStaticMarkup(<SectionResourcePicker data={d} current={d.lessons[0]} kind="video" value="" onChange={()=>{}} label="Link to a video lesson"/>);
  expect(html).toContain('Week / category / topic');expect(html).toContain('Traditional home');expect(html).not.toContain('value="other"');expect(html).not.toContain('Other paid module');
 });
});
