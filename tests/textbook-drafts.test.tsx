import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import catalog from '../src/textbook-catalog.json';
import { japaneseSpeechLines,JapaneseReadAloud } from '../src/JapaneseReadAloud';
import { TextbookDrafts } from '../src/TextbookDrafts';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';

describe('Grade textbook drafts',()=>{
 it('accounts for all source pages once across both textbooks',()=>{
  expect(catalog).toHaveLength(186);
  for(const [grade,total] of [[12,278],[13,270]]){
   const pages=catalog.filter(row=>row.grade===grade).flatMap(row=>row.pages);
   expect(pages).toEqual(Array.from({length:total},(_,index)=>index+1));
   expect(new Set(pages).size).toBe(total);
  }
  expect(catalog.every(row=>row.needsReview)).toBe(true);
 });
 it('offers the requested content types and the extra book sections',()=>{
  const tags=new Set(catalog.flatMap(row=>row.tags));
  for(const tag of ['Vocabulary','Model texts','Kaiwa','Culture','Practice & comprehension','Grammar','Writing'])expect(tags.has(tag)).toBe(true);
  for(const chapter of [21,22,23])expect(catalog.some(row=>row.chapter===chapter)).toBe(true);
 });
 it('offers Japanese speech and preserves individual dialogue lines',()=>{
  const text='Model dialogue\nA: お名前は何ですか。\nB: サチニです。\nEnglish instructions';
  expect(japaneseSpeechLines(text)).toEqual(['A: お名前は何ですか。','B: サチニです。']);
  const html=renderToStaticMarkup(<JapaneseReadAloud text={text}/>);
  expect(html).toContain('Listen in Japanese');expect(html).toContain('Listen to a line');
 });
 it('shows a teacher review index with a direct module link',()=>{
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData()} as any}><MemoryRouter><TextbookDrafts/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('548 source pages');expect(html).toContain('Preview &amp; listen');
  expect(html).toContain('/teacher/modules/al?batch=d0b03247-3bb&amp;tab=weeks');
  expect(html).toContain('Grade 12 &amp; 13 textbooks');
 });
});
