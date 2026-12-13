import React from 'react';
import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {n4CoreWords,n4KanjiMaterials,n4StudyWords,n4Vocabulary,n4WordSelection} from '../src/n4-materials';
import {editedVocabulary,lessonKanji} from '../src/vocabulary-catalog';
import {studyPlanSetup} from '../src/study-plan-setup';
import {studySchedule} from '../src/study-plan';
import {emptyData} from '../src/domain';
import {AppContext} from '../src/store';
import {VocabularyPractice} from '../src/VocabularyPractice';
import {JapaneseWriting,WritingPractice} from '../src/JapaneseWriting';
import {writingCharacters} from '../src/writing-characters';

describe('N4 supplied vocabulary and Kanji documents',()=>{
 it('covers the actual Word table and all five examples for every Kanji',()=>{
  expect(n4CoreWords).toHaveLength(634);
  expect(n4KanjiMaterials).toHaveLength(166);
  expect(n4KanjiMaterials.every(entry=>entry.examples.length===5)).toBe(true);
  expect(n4KanjiMaterials.filter(entry=>entry.month==='September')).toHaveLength(44);
  expect(n4KanjiMaterials.filter(entry=>entry.month==='October')).toHaveLength(62);
  expect(n4KanjiMaterials.filter(entry=>entry.month==='November')).toHaveLength(60);
  expect(n4CoreWords.every(word=>/[\u0d80-\u0dff]/.test(word.meaning))).toBe(true);
  expect(n4StudyWords.every(word=>word.kanji&&word.hiragana&&word.meaning&&word.hiragana.split('/').every(reading=>/^[\u3040-\u309fー]+$/u.test(reading)))).toBe(true);
 });
 it('deduplicates overlapping example words and keeps stable practice links',()=>{
  expect(n4StudyWords).toHaveLength(1296);
  expect(new Set(n4StudyWords.map(word=>word.id)).size).toBe(1296);
  const selected=n4WordSelection([...n4CoreWords,...n4CoreWords]);
  expect(selected.vocabulary).toHaveLength(634);
  expect(selected.vocabularyIds).toEqual(n4CoreWords.map(word=>word.id));
  expect(editedVocabulary([]).filter(group=>group.level==='n4')).toHaveLength(10);
  expect(lessonKanji(n4Vocabulary.find(group=>group.id==='n4-kanji-october')!,[])).toHaveLength(62);
 });
 it('links both N4 exam sittings and apportions the complete collection exactly once',()=>{
  const data=emptyData();data.courses=[{id:'squad-n4',active:true},{id:'squad-n5',active:true}];
  const plans=studyPlanSetup(data).filter(change=>change.table==='studyPlans'&&change.row.level==='N4');
  expect(plans).toHaveLength(2);
  for(const {row} of plans){expect(row.targets.vocabulary).toBe(1296);expect(row.vocabularyIds).toHaveLength(1296);expect(studySchedule(row as any).reduce((sum,day)=>sum+day.targets.vocabulary,0)).toBe(1296);}
 });
 it('opens a daily word selection publicly without showing unrelated words',()=>{
  const data=emptyData(),ids=n4CoreWords.slice(0,2).map(word=>word.id).join(',');
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,identity:null,demo:true,notify:()=>{}} as any}><MemoryRouter initialEntries={['/vocabulary?level=n4&words='+ids]}><VocabularyPractice/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Your study-plan words');expect((html.match(/aria-label="Reviewed /g)||[])).toHaveLength(2);
  expect(html).toContain('Flashcards &amp; practice');expect(html).not.toContain('Reviewed 赤ちゃん');
 });
 it('shows numbered N4 collections and all Kanji without month assignments',()=>{
  const render=(child:React.ReactNode,url:string)=>renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:null,demo:true,notify:()=>{}} as any}><MemoryRouter initialEntries={[url]}>{child}</MemoryRouter></AppContext.Provider>);
  const vocabulary=render(<VocabularyPractice/>,'/vocabulary?level=n4');
  expect(vocabulary).toContain('N4 Kanji examples · Set 1');expect(vocabulary).toContain('N4 Kanji examples · Set 3');
  const writing=render(<JapaneseWriting/>,'/writing?set=n4');
  expect(writing.match(/class="writing-character-card /g)).toHaveLength(166);
  for(const html of [vocabulary,writing])for(const month of ['September','October','November'])expect(html).not.toContain(month);
  expect(writing).not.toContain('aria-label="Kanji category"');
  const entry=writingCharacters.find(entry=>entry.level==='n4'&&entry.character===n4KanjiMaterials[0].character)!;
  const practice=render(<WritingPractice entry={entry} onClose={()=>{}} onPrevious={()=>{}} onNext={()=>{}}/>,'/writing?set=n4');
  expect(practice).toContain('Five example words');
  expect(practice).toContain('words='+n4KanjiMaterials[0].examples.map(word=>word.id).join(','));
 });
});
