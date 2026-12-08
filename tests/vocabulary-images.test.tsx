import React from 'react';
import { afterEach,describe,expect,it,vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { clipboardImageFiles,maxInlineImageChars,prepareInlineImage,validInlineSource,validateImageFile,validateInlineImages } from '../src/inline-images';
import { InlineImages,InlineImageEditor } from '../src/InlineImages';
import { parseVocabulary,vocabularyNote,vocabularyQuestions } from '../src/vocabulary-import';
import { VocabularyImport } from '../src/VocabularyImport';
import { lessonNote } from '../src/lesson-note';
import { autoQuizResult } from '../src/auto-quiz';
import { InteractiveForm } from '../src/InteractiveForm';
import { NoteContent } from '../src/ProtectedNotes';
import { AppContext } from '../src/store';
import { initialData } from '../src/seed';
import { publicCopy } from '../src/shared-offline';
import { validateSchedule } from '../src/assignment-scheduling';
import { FormResponse } from '../src/ScheduledWork';

const picture={id:'img1',src:'data:image/png;base64,iVBORw0KGgo=',alt:'Vocabulary chart'};
const text='結婚する | けっこんする | විවාහ වෙනවා\n退院する | たいいんする | රෝහලෙන් පිටවෙනවා\n着席する | ちゃくせきする | අසුන් ගන්නවා\n入学する | にゅうがくする | පාසලට ඇතුළත් වෙනවා';
afterEach(()=>vi.unstubAllGlobals());

describe('vocabulary import',()=>{
 it('parses pipe tables, tabs, arrows and vertical three-line groups without changing readings or meanings',()=>{
  const expected=parseVocabulary(text);
  for(const separator of ['\t','→'])expect(parseVocabulary(text.replaceAll(' | ',separator))).toEqual(expected);
  expect(parseVocabulary(text.replaceAll(' | ','\n'))).toEqual(expected);
  expect(parseVocabulary('| 日本語 | ひらがな | සිංහල තේරුම |\n| --- | --- | --- |\n'+text.split('\n').map(row=>'| '+row+' |').join('\n'))).toEqual(expected);
  expect(parseVocabulary('# වචන මාලාව\n'+text+'\n'+text)).toEqual(expected);
 });
 it('accepts CSV quoted meanings and refuses incomplete rows, malformed CSV and oversized input',()=>{
  expect(parseVocabulary('結婚する,けっこんする,"විවාහ වෙනවා, බැඳෙනවා"')[0].meaning).toBe('විවාහ වෙනවා, බැඳෙනවා');
  expect(()=>parseVocabulary('結婚する|けっこんする')).toThrow('three columns');
  expect(()=>parseVocabulary('結婚する\nけっこんする')).toThrow('complete rows');
  expect(()=>parseVocabulary('結婚する,けっこんする,"broken')).toThrow('quotation');
  expect(()=>parseVocabulary('x'.repeat(100001))).toThrow('100 vocabulary');
 });
 it('builds automatically marked questions in all three directions and preserves note spacing',()=>{
  const bank=parseVocabulary(text);
  for(const mode of ['reading','meaning','kanji'] as const){
   const questions=vocabularyQuestions(bank,bank,mode,'unique'),assignment={id:'quiz',published:true,kind:'form',releaseAt:0,deadlineAt:0,autoGrade:true,formQuestions:questions};
   expect(()=>validateSchedule(assignment)).not.toThrow();
   expect(questions.every(q=>new Set(q.options).size===4&&q.label&&q.explanation)).toBe(true);
   expect(autoQuizResult(assignment,Object.fromEntries(questions.map(q=>[q.id,q.options[q.correctOption!]]))).score).toBe(4);
  }
  expect(vocabularyNote(bank)).toContain('結婚する（けっこんする）\nවිවාහ වෙනවා\n\n退院する');
  expect(()=>vocabularyQuestions([...bank,...bank,...bank,...bank,...bank,bank[0]],bank,'reading','x')).toThrow('20 rows');
  expect(()=>vocabularyQuestions([bank[0]],bank.slice(0,2),'meaning','x')).toThrow('Four distinct');
 });
 it('offers paste and text-file import without uploading to an external service',()=>{
  for(const target of ['quiz','flashcards','notes'] as const){const html=renderToStaticMarkup(<AppContext.Provider value={{data:initialData(true),identity:null,demo:true} as any}><VocabularyImport target={target} onImport={()=>{}}/></AppContext.Provider>);expect(html).toContain('Paste / upload vocabulary');expect(html).toContain('Vocabulary text file');expect(html).toContain('Preview vocabulary');}
 });
});

describe('pasted question and note images',()=>{
 it('accepts only bounded raster images and rejects active SVG or external URLs',()=>{
  expect(validInlineSource(picture.src)).toBe(true);
  for(const src of ['data:image/svg+xml;base64,AAAA','https://example.test/image.png','javascript:alert(1)','data:image/png;base64,'+'A'.repeat(maxInlineImageChars)])expect(validInlineSource(src)).toBe(false);
  expect(()=>validateImageFile({type:'image/svg+xml',size:100})).toThrow('PNG, JPG or WebP');
  expect(()=>validateImageFile({type:'image/png',size:0})).toThrow('8 MB');
  expect(()=>validateInlineImages([picture,{...picture}])).toThrow('invalid');
  const big={...picture,src:'data:image/png;base64,'+'A'.repeat(95000)};
  expect(()=>validateInlineImages(Array.from({length:5},(_,i)=>({...big,id:String(i)})))).toThrow('too many images');
 });
 it('reads pasted files once, uses clipboard items as fallback and leaves ordinary text paste alone',()=>{
  const file={name:'image.png',type:'image/png',size:100} as File;
  const items=[{kind:'file',type:'image/png',getAsFile:()=>file}] as unknown as DataTransferItemList;
  expect(clipboardImageFiles({files:[file] as unknown as FileList,items})).toEqual([file]);
  expect(clipboardImageFiles({files:[] as unknown as FileList,items})).toEqual([file]);
  expect(clipboardImageFiles({files:[] as unknown as FileList,items:[] as unknown as DataTransferItemList})).toEqual([]);
 });
 it('resizes an image locally, releases its bitmap and bounds the embedded result',async()=>{
  const bitmap={width:3200,height:1600,close:vi.fn()},drawImage=vi.fn();
  vi.stubGlobal('createImageBitmap',vi.fn().mockResolvedValue(bitmap));
  const canvas={width:0,height:0,getContext:()=>({fillStyle:'',fillRect:vi.fn(),drawImage}),toDataURL:vi.fn().mockReturnValue(picture.src)};
  vi.stubGlobal('document',{createElement:()=>canvas});
  const result=await prepareInlineImage({name:'My chart.png',type:'image/png',size:100} as File,'new');
  expect(result).toEqual({...picture,id:'new',alt:'My chart'});expect(canvas.width).toBe(1600);expect(canvas.height).toBe(800);expect(drawImage).toHaveBeenCalledOnce();expect(bitmap.close).toHaveBeenCalledOnce();
 });
 it('saves image-only notes, shows quiz images and retains images in public offline copies',()=>{
  const note=lessonNote('lesson','','now','',[{id:'note1',title:'Chart',body:'',images:[picture]}]);
  expect(note.published).toBe(true);
  const html=renderToStaticMarkup(<AppContext.Provider value={{identity:null} as any}><NoteContent note={note}/></AppContext.Provider>);
  expect(html).toContain('Vocabulary chart');expect(html).toContain(picture.src);expect(html).toContain('protected-note-content');
  const question={...vocabularyQuestions(parseVocabulary(text),parseVocabulary(text),'reading','q')[0],images:[picture]};
  const form=renderToStaticMarkup(<InteractiveForm questions={[question]} answers={{}} onChange={()=>{}} onSubmit={()=>{}} busy={false}/>);
  expect(form).toContain(picture.src);
  expect(renderToStaticMarkup(<FormResponse assignment={{id:'quiz',kind:'form',formQuestions:[question]}} submission={{id:'s',status:'submitted',formAnswers:{[question.id]:'Answer'}}}/>)).toContain(picture.src);
  const quiz={id:'quiz',published:true,publicShare:true,kind:'form',releaseAt:0,formQuestions:[question],passageImages:[{...picture,id:'passage'}]};
  expect(publicCopy('quiz',quiz)?.record.formQuestions[0].images).toEqual([picture]);expect(publicCopy('quiz',quiz)?.record.passageImages).toEqual(quiz.passageImages);
  expect(publicCopy('lesson',{id:'lesson',published:true,publicShare:true,hasManagedNotes:true},note)?.note?.sections[0].images).toEqual([picture]);
 });
 it('provides file selection, paste guidance and safe image rendering',()=>{
  const html=renderToStaticMarkup(<InlineImageEditor images={[picture]} onChange={()=>{}}><textarea defaultValue="Notes"/></InlineImageEditor>);
  expect(html).toContain('Ctrl+V');expect(html).toContain('Remove image');expect(html).toContain('image/png,image/jpeg,image/webp');
  expect(renderToStaticMarkup(<InlineImages images={[{...picture,src:'javascript:alert(1)'}]}/>)).not.toContain('<img');
 });
});
