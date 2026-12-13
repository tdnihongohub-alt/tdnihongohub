import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import { japaneseSpeechLines,JapaneseReadAloud } from '../src/JapaneseReadAloud';
import { TeacherPracticeLibrary } from '../src/TeacherPracticeLibrary';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';

describe('Removed textbook import',()=>{
 it('offers Japanese speech and preserves individual dialogue lines',()=>{
  const text='Model dialogue\nA: お名前は何ですか。\nB: サチニです。\nEnglish instructions';
  expect(japaneseSpeechLines(text)).toEqual(['A: お名前は何ですか。','B: サチニです。']);
  const html=renderToStaticMarkup(<JapaneseReadAloud text={text}/>);
  expect(html).toContain('Listen in Japanese');expect(html).toContain('Listen to a line');
 });
 it('removes the import shortcut while keeping the other practice editors',()=>{
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData()} as any}><MemoryRouter><TeacherPracticeLibrary/></MemoryRouter></AppContext.Provider>);
  expect(html).not.toContain('/teacher/textbooks');expect(html).not.toContain('Grade 12');
  for(const destination of ['/interview','/writing?set=al','/vocabulary','/irodori'])expect(html).toContain(destination);
 });
});
