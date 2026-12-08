import { describe,it,expect,vi,afterEach } from 'vitest';
import { activityVocabulary } from '../src/activity-vocabulary';
import { adjectiveVocabulary,cacheCatalogRecords,catalogRecord,editedVocabulary,editedWritingCharacters,lessonKanji,publicVocabulary,readCatalogCache,validateCustomKanji,validateVocabularyWord,vocabularyDocumentId,writingDocumentId } from '../src/vocabulary-catalog';
import { alKanjiLessons } from '../src/writing-al';
import { alLessonLabel } from '../src/writing-characters';
afterEach(()=>vi.unstubAllGlobals());

describe('teacher-managed public vocabulary',()=>{
 it('offers separate い and な adjective sets from the corrected source',()=>{
  expect(adjectiveVocabulary).toHaveLength(2);
  expect(adjectiveVocabulary[0].words.find(word=>word.kanji==='温かい')?.hiragana).toBe('あたたかい');
  expect(adjectiveVocabulary[1].words.find(word=>word.kanji==='親切な')?.meaning).toContain('කරුණාවන්ත');
  expect(adjectiveVocabulary[0].words.some(word=>word.kanji==='親切な')).toBe(false);
  expect(publicVocabulary).toHaveLength(28);
 });
 it('adds and removes words in one lesson without changing the supplied book',()=>{
  const group=activityVocabulary[0],custom={id:'VOC-added',kanji:'勉学',hiragana:'べんがく',meaning:'ඉගෙනීම',english:'study'};
  const rows=[{id:vocabularyDocumentId(group.id),addedWords:[custom],hiddenWords:[group.words[0].id]}];
  const result=editedVocabulary(rows);
  expect(result[0].words.some(word=>word.id===custom.id)).toBe(true);
  expect(result[0].words.some(word=>word.id===group.words[0].id)).toBe(false);
  expect(activityVocabulary[0].words[0]).toBe(group.words[0]);
  expect(result[1].words).toEqual(activityVocabulary[1].words);
  expect(catalogRecord(rows,rows[0].id).hiddenWords).toContain(group.words[0].id);
 });
 it('keeps A/L lesson Kanji and N4/N5 writing edits in their chosen set',()=>{
  const first=activityVocabulary[0],source=lessonKanji(first,[]),removed=source[0].character;
  const rows=[
   {id:vocabularyDocumentId(first.id),hiddenKanji:[removed],addedKanji:[{character:'龍',reading:'りゅう',meaning:'මකරා'}]},
   {id:writingDocumentId('n4'),addedKanji:[{character:'藝',reading:'げい',meaning:'කලාව'}]},
  ];
  expect(lessonKanji(first,rows).some(entry=>entry.character===removed)).toBe(false);
  expect(lessonKanji(first,rows).find(entry=>entry.character==='龍')?.meaning).toBe('මකරා');
  const writing=editedWritingCharacters(rows);
  expect(writing.find(entry=>entry.level==='n4'&&entry.character==='藝')).toBeTruthy();
  expect(writing.find(entry=>entry.level==='al'&&entry.character==='龍')?.categories).toContain(alLessonLabel(alKanjiLessons[0]));
 });
 it('rejects duplicate or incomplete teacher entries',()=>{
  const word={id:'new',kanji:'新しい',hiragana:'あたらしい',meaning:'අලුත්',english:'new'};
  expect(()=>validateVocabularyWord(word,[])).not.toThrow();
  expect(()=>validateVocabularyWord(word,[word])).toThrow(/already/);
  expect(()=>validateVocabularyWord({...word,hiragana:'atarashii'},[])).toThrow(/Hiragana/);
  expect(()=>validateCustomKanji({character:'龍',reading:'りゅう',meaning:'මකරා'},[])).not.toThrow();
  expect(()=>validateCustomKanji({character:'龍龍',reading:'りゅう',meaning:'මකරා'},[])).toThrow(/one Kanji/);
 });
 it('keeps teacher edits available on a device after the public database goes offline',()=>{
  const values=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>values.get(key)||null,setItem:(key:string,value:string)=>values.set(key,value)});
  const row={id:vocabularyDocumentId('activity-1'),hiddenWords:['activity-1-1']};cacheCatalogRecords([row]);
  expect(readCatalogCache()).toEqual([row]);
  expect(editedVocabulary(readCatalogCache())[0].words.some(word=>word.id==='activity-1-1')).toBe(false);
 });
});
