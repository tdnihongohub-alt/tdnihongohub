import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { editableInterviewQuestions,InterviewPractice } from '../src/InterviewPractice';
import { Irodori,mergedIrodoriLessons } from '../src/Irodori';
import { editedWritingCharacters } from '../src/vocabulary-catalog';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import catalog from '../src/irodori-catalog.json';

describe('editable public practice',()=>{
 it('applies interview edits and deletions only to the intended interview path',()=>{
  const first=editableInterviewQuestions('job')[0];
  const content={id:'interviewQuestions' as const,overrides:[{mode:'job' as const,question:{...first,ja:'Edited question'}}],hiddenKeys:['job:102']};
  const job=editableInterviewQuestions('job',content);
  expect(job).toHaveLength(99);expect(job[0].ja).toBe('Edited question');expect(job.some(q=>q.id===102)).toBe(false);
  expect(editableInterviewQuestions('student',content)).toHaveLength(100);
 });
 it('only exposes interview edit actions to the teacher',()=>{
  for(const teacher of [false,true]){
   const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:teacher?{teacher:true}:null} as any}><MemoryRouter><InterviewPractice/></MemoryRouter></AppContext.Provider>);
   expect(html.includes('Teacher question editor')).toBe(teacher);expect(html.includes('Edit question')).toBe(teacher);
  }
 });
 it('keeps every official Irodori level and playable track link available',()=>{
  expect(catalog).toHaveLength(72);
  for(const level of ['starter','elementary01','elementary02','pre-intermediate'])expect(catalog.filter(row=>row.level===level)).toHaveLength(18);
  for(const row of catalog){expect(row.pdfUrl).toMatch(/^https:\/\/www\.irodori\.jpf\.go\.jp\/.+\.pdf$/);expect(row.tracks.length).toBeGreaterThan(0);expect(row.tracks.every(url=>url.endsWith('.mp3')&&!url.includes('['))).toBe(true);}
 });
 it('can hide and restore an official lesson without losing its links',()=>{
  const hidden=mergedIrodoriLessons({id:'irodoriLibrary',hiddenIds:['starter-1']});
  expect(hidden).toHaveLength(71);expect(hidden.some(row=>row.id==='starter-1')).toBe(false);
  expect(mergedIrodoriLessons({id:'irodoriLibrary',hiddenIds:[]})).toHaveLength(72);
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:null} as any}><MemoryRouter><Irodori/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Listen here');expect(html).not.toContain('Teacher controls');
 });
 it('adds and removes kana and advanced kanji within their own study sets',()=>{
  const entries=editedWritingCharacters([{id:'vocabulary-kana-hiragana',hiddenKana:['あ']},{id:'vocabulary-kanji-n3',hiddenKanji:['政'],addedKanji:[{character:'龘',reading:'とう',meaning:'Dragons'}]}]);
  expect(entries.some(row=>row.system==='hiragana'&&row.character==='あ')).toBe(false);
  expect(entries.some(row=>row.system==='katakana'&&row.character==='ア')).toBe(true);
  expect(entries.some(row=>row.level==='n3'&&row.character==='龘')).toBe(true);
 });
});
