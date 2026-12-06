import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { writingCharacters } from '../src/writing-characters';
import strokes from '../public/credits/kanjivg-strokes.json';
import { JapaneseWriting,WritingDrawing } from '../src/JapaneseWriting';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { pageMetadata } from '../src/search-metadata';

describe('public Japanese writing practice',()=>{
 it('has the complete basic kana sets and 20 clearly labelled starter kanji',()=>{
  expect(writingCharacters.filter(c=>c.system==='hiragana')).toHaveLength(46);
  expect(writingCharacters.filter(c=>c.system==='katakana')).toHaveLength(46);
  expect(writingCharacters.filter(c=>c.system==='kanji')).toHaveLength(20);
  expect(new Set(writingCharacters.map(c=>c.character)).size).toBe(112);
  expect(writingCharacters.find(c=>c.character==='し')?.reading).toBe('shi');
  expect(writingCharacters.find(c=>c.character==='ツ')?.reading).toBe('tsu');
 });
 it('includes ordered source paths and start labels for every character, with attribution',()=>{
  expect(strokes.source).toBe('KanjiVG');expect(strokes.license).toBe('CC BY-SA 3.0');
  for(const entry of writingCharacters){
   const drawing=strokes.characters[entry.character as keyof typeof strokes.characters];
   expect(drawing.paths.length).toBeGreaterThan(0);
   expect(drawing.labels.map(n=>n.number)).toEqual(drawing.paths.map((_,i)=>i+1));
   for(const d of drawing.paths){expect(d).toMatch(/^M/);expect(d).not.toMatch(/[<>]/);}
  }
  expect(strokes.characters['あ'].paths).toHaveLength(3);
  expect(strokes.characters['ア'].paths).toHaveLength(2);
  expect(strokes.characters['一'].paths).toHaveLength(1);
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
  expect(html.match(/class="writing-character-card /g)).toHaveLength(46);
  expect(html).toContain('CC BY-SA 3.0');expect(html).not.toContain('Teacher approval required');
  expect(pageMetadata('/writing').index).toBe(true);
 });
});
