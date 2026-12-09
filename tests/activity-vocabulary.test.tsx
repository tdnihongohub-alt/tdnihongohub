import React from 'react';
import coverage from './fixtures/al-book-vocabulary.json';
import { alKanjiLessons } from '../src/writing-al';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect,vi,afterEach } from 'vitest';
import { activityVocabulary,activityWordCount,findActivityWords } from '../src/activity-vocabulary';
import { validateCards,vocabularyRound,practiceAnswer } from '../src/flashcards';
import { parseVocabulary,vocabularyQuestions,vocabularyNote } from '../src/vocabulary-import';
import { VocabularyPractice,readVocabularyProgress } from '../src/VocabularyPractice';
import { VocabularyImport } from '../src/VocabularyImport';
import { AppContext } from '../src/store';
import { initialData } from '../src/seed';
import { pageMetadata } from '../src/search-metadata';
const render=(path='/vocabulary')=>renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><AppContext.Provider value={{data:initialData(true),identity:null,demo:true,notify:()=>{}} as any}><VocabularyPractice/></AppContext.Provider></MemoryRouter>);
afterEach(()=>vi.unstubAllGlobals());
describe('teacher-supplied activity vocabulary',()=>{
 it('contains twenty-six usable lesson decks with restored Japanese, readings and Sinhala',()=>{
  expect(activityVocabulary.map(group=>group.number)).toEqual(Array.from({length:26},(_,i)=>i+1));
  expect(activityWordCount).toBeGreaterThan(1400);
  const ids=activityVocabulary.flatMap(group=>group.words.map(word=>word.id));expect(new Set(ids).size).toBe(ids.length);
  for(const group of activityVocabulary){
   expect(validateCards(group.words)).toHaveLength(group.words.length);
   expect(new Set(group.words.map(word=>word.kanji+'|'+word.hiragana)).size).toBe(group.words.length);
   for(const word of group.words){expect(word.kanji).toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);expect(word.hiragana).toMatch(/^[\u3040-\u309fー]+$/);expect(word.meaning).toMatch(/[\u0d80-\u0dff]/);expect(word.english).toBeTruthy();}
  }
 });
 it('covers every vocabulary-table term in the supplied 26-lesson book',()=>{
  expect(coverage).toHaveLength(26);
  for(const reference of coverage){const group=activityVocabulary[reference.lesson-1];for(const alternatives of reference.wordTableTerms)expect(alternatives.some(term=>group.words.some(word=>word.kanji===term)),`Lesson ${reference.lesson}: ${alternatives.join(' / ')}`).toBe(true);}
  expect(activityVocabulary[12].words.find(word=>word.kanji==='句読点')?.hiragana).toBe('くとうてん');
  expect(activityVocabulary[20].words.find(word=>word.kanji==='貸借')?.hiragana).toBe('たいしゃく');
  expect(activityVocabulary[25].words.find(word=>word.kanji==='合唱')?.hiragana).toBe('がっしょう');
  // Original card IDs retain device-local review ticks as the collection grows.
  expect(activityVocabulary[0].words[0]).toMatchObject({id:'activity-1-1',kanji:'一'});
  expect(activityVocabulary[11].words[0].id).toBe('activity-12-1');
 });
 it('shows each lesson’s Kanji together with its vocabulary and opens the matching writing lesson',()=>{
  for(const source of alKanjiLessons){const html=render('/vocabulary?lesson=activity-'+source.number);expect(html).toContain(source.title);expect(html).toContain('/writing?set=al&amp;lesson='+source.number);expect(html.match(/aria-label="Practice writing /g)).toHaveLength(source.characters.split(' ').length);}
  expect(render('/vocabulary?lesson=activity-26')).toContain('英和辞典');
 });
 it('generates valid choices and automatically marks every word in all five question modes',()=>{
  for(const group of activityVocabulary)for(const word of group.words)for(const mode of ['reading','definition','hiragana','meaning','mixed']){
   const round=vocabularyRound(group.words,word,mode);
   expect(round.options).toContain(round.expected);expect(new Set(round.options).size).toBe(round.options.length);
   expect(round.options.length).toBeGreaterThan(1);
   expect(practiceAnswer(word,round.expected,0,0,round.field).correct).toBe(true);
  }
 });
 it('finds words in all four scripts and keeps contextual readings distinct',()=>{
  const group=activityVocabulary[0];
  for(const term of ['三百','さんびゃく','තුන්සියය','three hundred'])expect(findActivityWords(group,term)[0]?.kanji).toBe('三百');
  expect(group.words.find(word=>word.hiragana==='じゅっぷん')?.kanji).not.toBe(group.words.find(word=>word.hiragana==='じゅうぶん')?.kanji);
  expect(activityVocabulary[6].words.find(word=>word.kanji==='高い')?.english).toContain('expensive');
 });
 it('opens the public collection and a shared lesson without a student account',()=>{
  const home=render();expect(home.match(/Open lesson/g)).toHaveLength(32);expect(home).toContain('い形容詞');expect(home).toContain('な形容詞');expect(home).toContain('N5 verbs');expect(home).not.toContain('Request class access');
  const lesson=render('/vocabulary?lesson=activity-4');expect(lesson).toContain('Directions &amp; travelling');expect(lesson).toContain('りょこう');expect(lesson).toContain('සංචාරය');expect(lesson).toContain('Flashcards &amp; practice');expect(lesson).toContain('Copy lesson link');
  expect(render('/vocabulary?lesson=invalid')).toContain('All 32 sets');
  expect(pageMetadata('/vocabulary').index).toBe(true);
 });
 it('loads only valid review ticks and tolerates corrupt or unavailable browser storage',()=>{
  const id=activityVocabulary[0].words[0].id;
  vi.stubGlobal('localStorage',{getItem:()=>JSON.stringify([id,'unknown',null])});expect(readVocabularyProgress()).toEqual([id]);
  vi.stubGlobal('localStorage',{getItem:()=>'{broken'});expect(readVocabularyProgress()).toEqual([]);
 });
 it('lets teachers reuse each supplied lesson as notes, flashcards or marked quiz questions',()=>{
  for(const group of activityVocabulary){
   const text=group.words.map(word=>[word.kanji,word.hiragana,word.meaning].join(' | ')).join('\n');
   expect(parseVocabulary(text)).toHaveLength(group.words.length);
   expect(vocabularyNote(group.words)).toContain(group.words[0].hiragana);
   expect(vocabularyQuestions(group.words.slice(0,20),group.words,'reading','test')).toHaveLength(20);
  }
  const form=renderToStaticMarkup(<AppContext.Provider value={{data:initialData(true),identity:null,demo:true} as any}><VocabularyImport target="flashcards" onImport={()=>{}}/></AppContext.Provider>);
  expect(form).toContain('Use supplied activity words');expect(form).toContain('12. Weather &amp; seasons');
 });
});
