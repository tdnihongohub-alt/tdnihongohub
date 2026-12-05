import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { numberCards,copyFlashcards } from '../src/flashcards';
import { flashcardShareUrl,publicFlashcardsReady,shareFlashcardRecord } from '../src/flashcard-sharing';
import { CopyFlashcardLink } from '../src/CopyFlashcardLink';
import { FlashcardPractice } from '../src/KanjiFlashcards';
import { AppContext } from '../src/store';

describe('sharing individual flashcard sets',()=>{
 const lesson={id:'lesson',title:'Class lesson',courseId:'al',batchId:'paid',published:true};
 const deck={id:'set-1',lessonId:'lesson',courseId:'al',batchId:'paid',title:'Five useful words',cards:numberCards.slice(0,5),published:true,secondsPerCard:15};
 it('creates a production link for the exact set ID',()=>{
  expect(flashcardShareUrl('set-1')).toBe('https://tdnihongohub.com/share/flashcards/set-1');
  expect(flashcardShareUrl('set / 日本語')).toContain('set%20%2F%20%E6%97%A5%E6%9C%AC%E8%AA%9E');
  expect(()=>flashcardShareUrl('')).toThrow('Save the flashcard set');
 });
 it('requires the set and its parent lesson to be published before preparing a public link',()=>{
  expect(()=>shareFlashcardRecord({...deck,published:false},lesson)).toThrow('Publish both');
  expect(()=>shareFlashcardRecord(deck,{...lesson,published:false})).toThrow('Publish both');
  expect(()=>shareFlashcardRecord(deck,{...lesson,id:'other'})).toThrow('Save this flashcard set');
  expect(shareFlashcardRecord(deck,lesson)).toMatchObject({id:'set-1',publicShare:true});
 });
 it('does not expose private, disabled, draft or incomplete sets',()=>{
  expect(publicFlashcardsReady(deck)).toBe(false);
  expect(publicFlashcardsReady({...deck,publicShare:true})).toBe(true);
  expect(publicFlashcardsReady({...deck,publicShare:false})).toBe(false);
  expect(publicFlashcardsReady({...deck,publicShare:true,published:false})).toBe(false);
  expect(publicFlashcardsReady({...deck,publicShare:true,cards:[]})).toBe(false);
 });
 it('only opts in the chosen set and resets public sharing on copied sets',()=>{
  const data=emptyData();data.lessons=[lesson];data.flashcardDecks=[{...deck,publicShare:true},{...deck,id:'sibling',publicShare:false}];
  const before=structuredClone(data);const copiedLesson={...lesson,id:'copy'};
  const changes=copyFlashcards(data,lesson,copiedLesson);
  expect(changes).toHaveLength(2);expect(changes.every(c=>c.row.publicShare===false)).toBe(true);
  expect(data).toEqual(before);expect(shareFlashcardRecord(deck,lesson).id).toBe('set-1');
 });
 it('makes public sharing an explicit teacher control with an off switch',()=>{
  const data=emptyData();data.courses=[{id:'al',access:'free',published:true,active:true}];data.batches=[{id:'paid',courseId:'al',access:'free',active:true,monthlyFee:0}];data.lessons=[lesson];data.flashcardDecks=[deck];
  const render=(teacher:boolean)=>renderToStaticMarkup(<AppContext.Provider value={{data,identity:{teacher}} as any}><CopyFlashcardLink deckId="set-1"/></AppContext.Provider>);
  expect(render(true)).toContain('Copy flashcard link');expect(render(false)).toBe('');
  data.flashcardDecks[0]={...deck,publicShare:true};expect(render(true)).not.toContain('Disable public link');
 });
 it('keeps the same flip and timed practice modes in the shareable player',()=>{
  const html=renderToStaticMarkup(<FlashcardPractice deck={deck}/>);
  for(const text of ['Five useful words','Flip &amp; learn','Hiragana','Sinhala','15 seconds','Start learning'])expect(html).toContain(text);
 });
});
