import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { writingCharacters,n5Categories } from '../src/writing-characters';
import n4 from '../src/writing-n4.json';
import { alKanjiLessons } from '../src/writing-al';
import { alLessonLabel } from '../src/writing-characters';
import strokes from '../public/credits/kanjivg-strokes.json';
import { JapaneseWriting,WritingDrawing,writingStrokeCount } from '../src/JapaneseWriting';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { pageMetadata } from '../src/search-metadata';

describe('public Japanese writing practice',()=>{
 it('includes separate advanced JLPT study sets with readings and meanings',()=>{
  for(const [level,count] of [['n3',367],['n2',367],['n1',1232]] as const){
   const entries=writingCharacters.filter(entry=>entry.level===level);
   expect(entries).toHaveLength(count);expect(new Set(entries.map(entry=>entry.character)).size).toBe(count);
   expect(entries.every(entry=>entry.reading&&entry.meaning)).toBe(true);
  }
 });
 it('has both full kana charts and separate teacher-selected N5 and N4 study sets',()=>{
  for(const system of ['hiragana','katakana']){
   expect(writingCharacters.filter(c=>c.system===system)).toHaveLength(114);
   expect(writingCharacters.filter(c=>c.system===system&&c.kanaGroup==='basic')).toHaveLength(46);
   expect(writingCharacters.filter(c=>c.system===system&&c.kanaGroup==='voiced')).toHaveLength(26);
   expect(writingCharacters.filter(c=>c.system===system&&c.kanaGroup==='combinations')).toHaveLength(33);
  }
  expect(writingCharacters.filter(c=>c.level==='n5')).toHaveLength(109);
  expect(writingCharacters.filter(c=>c.level==='n4').map(c=>c.character)).toEqual(n4.map(c=>c.character));
  expect(n4).toHaveLength(166);
  expect(new Set(writingCharacters.map(c=>`${c.system}:${c.level}:${c.character}`)).size).toBe(writingCharacters.length);
  expect(writingCharacters.every(c=>c.reading&&(!c.level||c.meaning))).toBe(true);
  expect(writingCharacters.find(c=>c.character==='し')?.reading).toBe('shi');
  expect(writingCharacters.find(c=>c.character==='ツ')?.reading).toBe('tsu');
 });
 it('keeps all 26 A/L syllabus groups, readings and Sinhala meanings in a separate public set',()=>{
  expect(alKanjiLessons.map(lesson=>lesson.number)).toEqual(Array.from({length:26},(_,i)=>i+1));
  const cards=writingCharacters.filter(c=>c.level==='al');expect(cards).toHaveLength(349);
  for(const lesson of alKanjiLessons)for(const character of lesson.characters.split(' ')){
   const card=cards.find(c=>c.character===character);expect(card?.categories).toContain(alLessonLabel(lesson));
   expect(card?.reading).toBeTruthy();expect(card?.meaning).toMatch(/[\u0d80-\u0dff]/);
  }
  expect(alKanjiLessons[0].characters.split(' ')).toContain('才');
  expect(alKanjiLessons[25].characters.split(' ')).toEqual(['留','英','研','究','試','験','表','現','点','能','面','練','合']);
 });
 it('opens a single shared book lesson with the matching vocabulary link',()=>{
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:null} as any}><MemoryRouter initialEntries={['/writing?set=al&lesson=18']}><JapaneseWriting/></MemoryRouter></AppContext.Provider>);
  expect(html.match(/class="writing-character-card /g)).toHaveLength(14);expect(html).toContain('/vocabulary?lesson=activity-18');
  expect(alKanjiLessons[4].characters).toContain('来');expect(alKanjiLessons[17].characters).toContain('名 元 単');
 });
 it('retains every requested category and compound without duplicate cards within a set',()=>{
  expect(n5Categories).toHaveLength(7);
  for(const group of n5Categories)for(const character of group.characters.split(' ')){
   const matches=writingCharacters.filter(c=>c.level==='n5'&&c.character===character);
   expect(matches).toHaveLength(1);expect(matches[0].categories).toContain(group.title);
  }
  for(const character of ['父母','家族','公園','勉強','練習'])expect(writingCharacters.some(c=>c.level==='n5'&&c.character===character)).toBe(true);
  expect(writingCharacters.find(c=>c.level==='n5'&&c.character==='山')?.categories).toEqual(['Places & Direction','Nature']);
  expect(writingCharacters.find(c=>c.character==='ちゃ')?.aliases).toContain('chya');
  expect(writingCharacters.find(c=>c.character==='チャ')?.reading).toBe('cha');
  expect(writingCharacters.find(c=>c.character==='が')?.reading).toBe('ga');
  expect(writingCharacters.find(c=>c.character==='だ')?.reading).toBe('da');
 });
 it('includes ordered source paths and start labels for every character, with attribution',()=>{
  expect(strokes.source).toBe('KanjiVG');expect(strokes.license).toBe('CC BY-SA 3.0');
  for(const character of new Set(writingCharacters.flatMap(entry=>Array.from(entry.character)))){
   const drawing=strokes.characters[character as keyof typeof strokes.characters];
   expect(drawing.paths.length).toBeGreaterThan(0);
   expect(drawing.labels.map(n=>n.number)).toEqual(drawing.paths.map((_,i)=>i+1));
   for(const d of drawing.paths){expect(d).toMatch(/^[Mm]/);expect(d).not.toMatch(/[<>]/);}
  }
  expect(strokes.characters['あ'].paths).toHaveLength(3);
  expect(strokes.characters['ア'].paths).toHaveLength(2);
  expect(strokes.characters['一'].paths).toHaveLength(1);
 });
 it('animates compounds and combinations across glyph boundaries with continuous numbers',()=>{
  for(const character of ['きゃ','ぎゅ','公園','練習']){
   const first=Array.from(character)[0],count=writingStrokeCount(first),total=writingStrokeCount(character);
   const html=renderToStaticMarkup(<WritingDrawing character={character} shown={count+1} animate/>);
   expect(html).toContain('viewBox="0 0 218 109"');
   expect(html.match(/class="writing-ghost"/g)).toHaveLength(total);
   expect(html.match(/class="writing-draw-stroke"/g)).toHaveLength(1);
   expect(html.match(/<text /g)).toHaveLength(count+1);
   expect(html).toContain('>'+String(count+1)+'</text>');
  }
 });
 it('limits an animated diagram to the selected stroke and preserves the full faint guide',()=>{
  const html=renderToStaticMarkup(<WritingDrawing character="あ" shown={1} animate/>);
  expect(html.match(/class="writing-ghost"/g)).toHaveLength(3);
  expect(html.match(/class="writing-draw-stroke"/g)).toHaveLength(1);
  expect(html.match(/<text /g)).toHaveLength(1);
  expect(html).toContain('あ stroke-order diagram');
 });
 it('opens the public library without an account and exposes the three script tabs',()=>{
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:null} as any}><MemoryRouter><JapaneseWriting/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Hiragana writing cards');expect(html).toContain('Katakana');expect(html).toContain('Kanji');
  expect(html.match(/class="writing-character-card /g)).toHaveLength(114);
  expect(html).toContain('CC BY-SA 3.0');expect(html).not.toContain('Teacher approval required');
  expect(pageMetadata('/writing').index).toBe(true);
 });
 it('opens the shared A/L set directly without sign-in and offers all lesson groups',()=>{
  const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:null} as any}><MemoryRouter initialEntries={['/writing?set=al']}><JapaneseWriting/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('A/L Kanji · 26 lessons');expect(html.match(/class="writing-character-card /g)).toHaveLength(349);
  expect(html).toContain('All 26 lessons');expect(html).toContain('Lesson 26 · 日本に留学したいです');expect(html).not.toContain('Teacher approval required');
 });
});
