import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { Syllabus } from '../src/Syllabus';
import { FlashcardPractice,FlashcardEditor } from '../src/KanjiFlashcards';
import { numberCards,flashcardPlan,vocabularyRound,practiceAnswer } from '../src/flashcards';
import { populatedModuleTabs } from '../src/module-tabs';

describe('teacher-controlled syllabus',()=>{
 function render(lessons:any[]){return renderToStaticMarkup(<AppContext.Provider value={{data:emptyData()} as any}><MemoryRouter><Syllabus lessons={lessons} teacher batchId="m" onCreate={()=>{}} onEdit={()=>{}} onQuiz={()=>{}} onFlashcards={()=>{}}/></MemoryRouter></AppContext.Provider>);}
 it('keeps existing recordings out of the syllabus until the teacher chooses them',()=>{
  const lessons=[{id:'recording',title:'Unplanned recording',recordingUrl:'https://youtu.be/abcdefghijk',syllabusReading:'よみかた'}];
  expect(render(lessons)).toContain('Your syllabus is blank');
  expect(render(lessons)).not.toContain('Unplanned recording');
  expect(populatedModuleTabs(emptyData(),'c','m',lessons,[],'s')).not.toContain('syllabus');
  lessons[0]={...lessons[0],inSyllabus:true} as any;
  expect(render(lessons)).toContain('Unplanned recording');
  expect(populatedModuleTabs(emptyData(),'c','m',lessons,[],'s')).toContain('syllabus');
 });
});
describe('vocabulary flashcards',()=>{
 it('saves separate vocabulary sets without changing existing kanji sets',()=>{
  const data=emptyData(),lesson={id:'l',courseId:'c',batchId:'m',title:'Words'};data.lessons=[lesson];
  data.flashcardDecks=[{id:'kanji',lessonId:'l',cardType:'kanji',cards:numberCards,published:true,title:'Numbers'}];
  const before=structuredClone(data);
  const plan=flashcardPlan(data,lesson,{id:'vocab',cardType:'vocabulary',cards:numberCards,title:'My vocabulary',published:true,secondsPerCard:20});
  expect(plan[0].row).toMatchObject({cardType:'vocabulary',title:'My vocabulary',secondsPerCard:20});
  expect(plan[1].row.flashcardSets).toHaveLength(2);expect(data).toEqual(before);
 });
 it('checks reading and Sinhala answers against the chosen mode, including timeouts',()=>{
  for(const [mode,field] of [['reading','hiragana'],['definition','meaning']] as const){
   const round=vocabularyRound(numberCards,numberCards[0],mode,0,()=>.5);
   expect(round.prompt).toBe('一');expect(round.field).toBe(field);expect(round.options).toContain(numberCards[0][field]);
   expect(practiceAnswer(numberCards[0],round.expected,100,99,round.field).correct).toBe(true);
   expect(practiceAnswer(numberCards[0],round.expected,100,100,round.field).correct).toBe(false);
  }
  const sameReading=[...numberCards,{id:'same',kanji:'壱',hiragana:'いち',meaning:'එක'}];
  expect(vocabularyRound(sameReading,numberCards[0],'hiragana').options).not.toContain('壱');
 });
 it('offers vocabulary creation and both forward practice modes',()=>{
  const data=emptyData(),lesson={id:'l',courseId:'c',title:'Words'};data.lessons=[lesson];
  const editor=renderToStaticMarkup(<AppContext.Provider value={{data} as any}><FlashcardEditor lesson={lesson} onClose={()=>{}}/></AppContext.Provider>);
  expect(editor).toContain('Flashcard type');expect(editor).toContain('Vocabulary · 語彙');
  const player=renderToStaticMarkup(<FlashcardPractice deck={{id:'v',title:'My words',cardType:'vocabulary',cards:numberCards}}/>);
  expect(player).toContain('Japanese → Hiragana');expect(player).toContain('Japanese → Sinhala');
 });
});
