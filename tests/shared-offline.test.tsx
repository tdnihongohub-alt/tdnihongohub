import React from 'react';
import { beforeEach,describe,expect,it,vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createContext,runInContext } from 'node:vm';
import { sharedOfflinePlugin } from '../scripts/shared-offline-plugin';
import { publicCopy,loadSharedCopy,readSharedCopy,saveSharedCopy,sharedCopyKey } from '../src/shared-offline';
import { SharedLearningTools } from '../src/SharedLearningTools';
import { festivalDesigns,generalHeroImage } from '../src/festival-designs';

const quiz={id:'quiz',title:'Shared quiz',kind:'form',publicShare:true,published:true,releaseAt:0,formQuestions:[{id:'q1',label:'一',type:'choice',options:['いち','に'],correctOption:0,required:true}],timeLimitMinutes:20};
beforeEach(()=>{
 const storage:Record<string,string>={};
 Object.defineProperties(storage,{getItem:{value:(key:string)=>storage[key]??null},setItem:{value:(key:string,value:string)=>{storage[key]=value;}},removeItem:{value:(key:string)=>{delete storage[key];}}});
 vi.stubGlobal('localStorage',storage);
});
describe('anonymous shared content offline',()=>{
 it('refreshes the hosted catalogue online and keeps the last copy available offline',async()=>{
  let source='';const plugin=sharedOfflinePlugin(),generate=plugin.generateBundle as Function;
  generate.call({emitFile:(asset:{source:string})=>{source=asset.source;}},{},{'assets/app.js':{}});
  const handlers:Record<string,Function>={},saved={ok:true,id:'saved'},live={ok:true,clone:()=>({id:'new copy'})};
  const cache={match:vi.fn().mockResolvedValue(saved),put:vi.fn()},fetch=vi.fn().mockResolvedValue(live);
  const self={location:{origin:'https://tdnihongohub.com'},addEventListener:(name:string,handler:Function)=>{handlers[name]=handler;}};
  runInContext(source,createContext({self,caches:{open:async()=>cache},fetch,URL}));
  const request={url:self.location.origin+'/published-learning/catalog.json',method:'GET',mode:'cors'};
  const load=async()=>{let result:Promise<unknown>;handlers.fetch({request,respondWith:(promise:Promise<unknown>)=>{result=promise;}});return result!;};
  expect(await load()).toBe(live);expect(cache.put).toHaveBeenCalledWith(request,{id:'new copy'});
  fetch.mockRejectedValueOnce(Error('Offline'));expect(await load()).toBe(saved);
 });
 it('opens a public quiz online then returns it without any network when offline',async()=>{
  const fetchRecord=vi.fn().mockResolvedValue(quiz);
  const live=await loadSharedCopy('quiz','quiz',fetchRecord,undefined,true);
  expect(live.copy?.record.title).toBe(quiz.title);expect(live.cached).toBe(false);
  fetchRecord.mockClear();const offline=await loadSharedCopy('quiz','quiz',fetchRecord,undefined,false);
  expect(fetchRecord).not.toHaveBeenCalled();expect(offline.copy?.record.formQuestions).toEqual(quiz.formQuestions);expect(offline.cached).toBe(true);
 });
 it('handles quota failures with a saved public copy but never invents a first-visit copy',async()=>{
  saveSharedCopy('quiz',quiz);
  const exhausted=()=>Promise.reject({code:'resource-exhausted'});
  expect((await loadSharedCopy('quiz','quiz',exhausted,undefined,true)).copy?.record.id).toBe('quiz');
  expect((await loadSharedCopy('quiz','new',exhausted,undefined,true)).copy).toBeNull();
 });
 it('removes disabled, deleted, scheduled, draft and permission-denied content instead of serving stale data online',async()=>{
  for(const answer of [null,{...quiz,publicShare:false},{...quiz,published:false},{...quiz,releaseAt:4102444800000}]){
   saveSharedCopy('quiz',quiz);expect((await loadSharedCopy('quiz','quiz',async()=>answer,undefined,true)).copy).toBeNull();expect(readSharedCopy('quiz','quiz')).toBeNull();
  }
  for(const code of ['permission-denied','firestore/permission-denied','unauthenticated','not-found']){
   saveSharedCopy('quiz',quiz);expect((await loadSharedCopy('quiz','quiz',async()=>{throw {code};},undefined,true)).copy).toBeNull();expect(readSharedCopy('quiz','quiz')).toBeNull();
  }
 });
 it('never caches teacher metadata, private material or unreleased notes',()=>{
  expect(publicCopy('quiz',{...quiz,publicShare:false})).toBeNull();
  const copy=publicCopy('quiz',{...quiz,teacherNotes:'private',email:'teacher@example.test',formQuestions:[{...quiz.formQuestions[0],internalComment:'private'}]});
  expect(JSON.stringify(copy)).not.toMatch(/private|example.test/);
  const lesson={id:'lesson',published:true,publicShare:true,hasManagedNotes:true,title:'Lesson'};
  for(const note of [{id:'lesson',published:false,releaseAt:0,body:'draft'},{id:'lesson',published:true,releaseAt:4102444800000,body:'later'},{id:'other',published:true,releaseAt:0,body:'wrong'}])expect(publicCopy('lesson',lesson,note)?.note).toBeNull();
  const note={id:'lesson',published:true,releaseAt:0,body:'Line 1\n\nLine 2',sections:[{id:'n1',title:'Note',body:'A\n\nB'}]};
  expect(publicCopy('lesson',lesson,note)?.note).toEqual(note);
 });
 it('supports multiple titled flashcard sets without sign-in or exposing sibling sets',async()=>{
  const deck={id:'deck',published:true,publicShare:true,title:'Numbers',lessonId:'lesson',cardType:'vocabulary',cards:[{id:'one',kanji:'一',hiragana:'いち',meaning:'එක'}]};
  await loadSharedCopy('flashcards','deck',async()=>deck,undefined,true);
  expect((await loadSharedCopy('flashcards','deck',vi.fn(),undefined,false)).copy?.record.cards).toEqual(deck.cards);
  expect(readSharedCopy('flashcards','deck')?.record.cardType).toBe('vocabulary');
  expect(readSharedCopy('flashcards','sibling')).toBeNull();expect(publicCopy('flashcards',{...deck,published:false})).toBeNull();
 });
 it('discards corrupt cache entries and tolerates unavailable storage',async()=>{
  localStorage.setItem(sharedCopyKey('quiz','quiz'),'broken JSON');expect(readSharedCopy('quiz','quiz')).toBeNull();
  vi.stubGlobal('localStorage',{getItem:()=>{throw Error();},setItem:()=>{throw Error();},removeItem:()=>{throw Error();}});
  expect((await loadSharedCopy('quiz','quiz',async()=>quiz,undefined,true)).copy?.record.title).toBe(quiz.title);
 });
 it('shows the corner discovery link without requiring an identity',()=>{
  const html=renderToStaticMarkup(<MemoryRouter><SharedLearningTools/></MemoryRouter>);
  expect(html).toContain('Explore more');expect(html).toContain('href="/courses?access=Free"');expect(html).not.toContain('/login');
 });
});

describe('offline application shell',()=>{
 it('fetches fresh public pages online and applies an update only after the page requests it',async()=>{
  let source='';(sharedOfflinePlugin().generateBundle as Function).call({emitFile:(asset:{source:string})=>{source=asset.source;}},{},{'assets/app.js':{}});
  const handlers:Record<string,Function>={},live={ok:true},fetch=vi.fn().mockResolvedValue(live),skipWaiting=vi.fn().mockResolvedValue(undefined);
  const caches={open:async()=>({addAll:async()=>{}}),match:vi.fn().mockResolvedValue('old shell')};
  const self={location:{origin:'https://tdnihongohub.com'},skipWaiting,addEventListener:(name:string,handler:Function)=>{handlers[name]=handler;}};
  runInContext(source,createContext({self,caches,fetch,URL}));
  let install:Promise<unknown>;handlers.install({waitUntil:(promise:Promise<unknown>)=>{install=promise;}});await install!;expect(skipWaiting).not.toHaveBeenCalled();
  const request={url:self.location.origin+'/courses',method:'GET',mode:'navigate'};let result:Promise<unknown>;
  handlers.fetch({request,respondWith:(promise:Promise<unknown>)=>{result=promise;}});expect(await result!).toBe(live);expect(fetch).toHaveBeenCalledWith(request,{cache:'no-store'});expect(caches.match).not.toHaveBeenCalled();
  let update:Promise<unknown>;handlers.message({data:{type:'APPLY_SITE_UPDATE'},waitUntil:(promise:Promise<unknown>)=>{update=promise;}});await update!;expect(skipWaiting).toHaveBeenCalledOnce();
 });
 it('preloads built JS/CSS and routes only public navigations; never caches Firebase, sign-in or workspace responses',async()=>{
  const plugin=sharedOfflinePlugin(),emitFile=vi.fn();
  (plugin.generateBundle as Function).call({emitFile},{},{'assets/app-a.js':{},'assets/app-a.css':{},'private.json':{}});
  const source=emitFile.mock.calls[0][0].source as string;
  const handlers:Record<string,Function>={},cache={addAll:vi.fn().mockResolvedValue(undefined),match:vi.fn().mockResolvedValue('cached asset')};
  const caches={open:vi.fn().mockResolvedValue(cache),match:vi.fn().mockResolvedValue('offline shell'),keys:vi.fn().mockResolvedValue([]),delete:vi.fn()};
  const fetch=vi.fn().mockRejectedValue(Error('Offline'));
  const self={location:{origin:'https://tdnihongohub.com'},clients:{claim:vi.fn()},addEventListener:(name:string,handler:Function)=>{handlers[name]=handler;}};
  runInContext(source,createContext({self,caches,fetch,URL}));
  let install:Promise<unknown>|undefined;handlers.install({waitUntil:(promise:Promise<unknown>)=>{install=promise;}});await install;
  expect(cache.addAll).toHaveBeenCalledWith(['/index.html','/assets/app-a.css','/assets/app-a.js','/published-learning/catalog.json',generalHeroImage,'/brand/td-nihongo-hub-logo.jpg',...festivalDesigns.flatMap(design=>[design.image,design.thumbnail])]);
  for(const path of ['/share/quiz/q','/share/lesson/l','/share/flashcards/d','/free-lessons','/courses?access=Free','/courses?view=recordings','/writing','/writing/','/vocabulary?lesson=activity-4']){
   const respondWith=vi.fn();handlers.fetch({request:{url:self.location.origin+path,method:'GET',mode:'navigate'},respondWith});expect(await respondWith.mock.calls[0][0]).toBe('offline shell');
  }
  for(const path of ['/teacher/students','/student/payments','/login','https://firestore.googleapis.com/database']){
   const respondWith=vi.fn();handlers.fetch({request:{url:path.startsWith('https:')?path:self.location.origin+path,method:'GET',mode:'navigate'},respondWith});expect(respondWith).not.toHaveBeenCalled();
  }
 });
});
