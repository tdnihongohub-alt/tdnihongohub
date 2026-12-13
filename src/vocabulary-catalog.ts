import { n4Vocabulary,n4KanjiMaterials } from './n4-materials';
import { adjectiveWords } from './al-kanji-vocabulary';
import { additionalIAdjectives,additionalNaAdjectives,n5VerbVocabulary } from './n5-vocabulary';
import { activityVocabulary } from './activity-vocabulary';
import type { ActivityVocabularyLesson,ActivityWord } from './activity-vocabulary';
import type { Row } from './domain';
import { alKanjiLessons } from './writing-al';
import { alLessonLabel,writingCharacters } from './writing-characters';
import type { KanjiLevel,WritingCharacter,WritingSystem,KanaGroup } from './writing-characters';

const adjectiveLesson=(id:string,number:number,title:string,japanese:string,icon:string,words:Array<{word:string;reading:string;meaning:string;family?:string;english?:string}>):ActivityVocabularyLesson=>({
 id,number,title,japanese,icon,words:words.map((word,index)=>({id:id+'-'+(index+1),kanji:word.word,hiragana:word.reading,meaning:word.meaning,english:word.english||word.family||''})),
});
export const adjectiveVocabulary=[
 adjectiveLesson('adjective-i',27,'い形容詞 · Describing words','い形容詞','🌷',[...adjectiveWords.filter(word=>!word.word.endsWith('な')&&word.word!=='人気のある'),...additionalIAdjectives.filter(word=>!adjectiveWords.some(base=>base.word===word.word&&base.reading===word.reading))]),
 adjectiveLesson('adjective-na',28,'な形容詞 · Describing words','な形容詞・関連表現','🌼',[...adjectiveWords.filter(word=>word.word.endsWith('な')||word.word==='人気のある'),...additionalNaAdjectives.filter(word=>!adjectiveWords.some(base=>base.word===word.word&&base.reading===word.reading))]),
];
export const publicVocabulary=[...activityVocabulary,...adjectiveVocabulary,...n5VerbVocabulary,...n4Vocabulary];

export type CustomKanji={character:string;reading:string;meaning:string};
export type CustomKana={character:string;reading:string;system:Exclude<WritingSystem,'kanji'>;kanaGroup:KanaGroup};
export type VocabularyCatalogRecord=Row&{addedWords?:ActivityWord[];hiddenWords?:string[];addedKanji?:CustomKanji[];hiddenKanji?:string[];addedKana?:CustomKana[];hiddenKana?:string[]};
export const vocabularyDocumentId=(lessonId:string)=>'vocabulary-'+lessonId;
export const writingDocumentId=(level:Exclude<KanjiLevel,'al'>)=>'vocabulary-kanji-'+level;
export const kanaDocumentId=(system:'hiragana'|'katakana')=>'vocabulary-kana-'+system;
export const catalogCacheKey='td-vocabulary-catalog-v1';
export function readCatalogCache():VocabularyCatalogRecord[]{
 try{const saved=JSON.parse(localStorage.getItem(catalogCacheKey)||'[]');return Array.isArray(saved)?saved.filter(row=>row&&typeof row.id==='string'&&row.id.startsWith('vocabulary-')):[];}catch{return [];}
}
export function cacheCatalogRecords(rows:VocabularyCatalogRecord[]){
 try{const previous=readCatalogCache(),merged=new Map(previous.map(row=>[row.id,row]));for(const row of rows)merged.set(row.id,row);localStorage.setItem(catalogCacheKey,JSON.stringify([...merged.values()]));}catch{/* Keep the current page available if device storage is full. */}
}
export function catalogRecord(rows:Row[],id:string):VocabularyCatalogRecord{
 return (rows.find(row=>row.id===id) as VocabularyCatalogRecord|undefined)||{id};
}
export function vocabularyWithEdits(group:ActivityVocabularyLesson,rows:Row[]):ActivityVocabularyLesson{
 const record=catalogRecord(rows,vocabularyDocumentId(group.id));
 const hidden=new Set(Array.isArray(record.hiddenWords)?record.hiddenWords:[]);
 const additions=Array.isArray(record.addedWords)?record.addedWords:[];
 const words=[...group.words,...additions.filter(word=>word&&typeof word.id==='string'&&!group.words.some(base=>base.id===word.id))].filter(word=>!hidden.has(word.id));
 return {...group,words};
}
export function editedVocabulary(rows:Row[]){return publicVocabulary.map(group=>vocabularyWithEdits(group,rows));}
export function validateVocabularyWord(word:ActivityWord,existing:ActivityWord[]){
 if(!word.kanji.trim()||word.kanji.length>40||!word.hiragana.trim()||word.hiragana.length>100||!word.meaning.trim()||word.meaning.length>200||word.english.length>100)throw Error('Add a Japanese word, Hiragana reading and Sinhala meaning within the field limits.');
 if(!/^[\u3040-\u309fー]+$/.test(word.hiragana.trim()))throw Error('Enter the reading in Hiragana.');
 if(existing.some(entry=>entry.kanji===word.kanji.trim()&&entry.hiragana===word.hiragana.trim()))throw Error('This word and reading are already in the lesson.');
}
export function validateCustomKanji(entry:CustomKanji,existing:WritingCharacter[]){
 if(!/^[\u3400-\u9fff]$/u.test(entry.character))throw Error('Enter one Kanji character.');
 if(!entry.reading.trim()||entry.reading.length>100||!entry.meaning.trim()||entry.meaning.length>200)throw Error('Add a reading and Sinhala meaning for this Kanji.');
 if(existing.some(item=>item.character===entry.character))throw Error('This Kanji is already in the selected lesson or study set.');
}
export function lessonKanji(group:ActivityVocabularyLesson,rows:Row[]):WritingCharacter[]{
 if(group.level==='n4')return n4KanjiMaterials.filter(entry=>group.kind==='kanji-examples'?group.id==='n4-kanji-'+entry.month.toLowerCase():entry.examples.some(word=>group.words.some(item=>item.id===word.id))).map(entry=>({character:entry.character,reading:[entry.on,entry.kun].filter(value=>value!=='—').join(' / '),meaning:entry.meaning,system:'kanji' as const,level:'n4' as const,categories:[entry.month]}));
 if(group.number>26)return [];
 const source=alKanjiLessons.find(lesson=>lesson.number===group.number);
 if(!source)return [];
 const record=catalogRecord(rows,vocabularyDocumentId(group.id)),hidden=new Set(record.hiddenKanji||[]);
 const base=source.characters.split(' ').filter(character=>!hidden.has(character)).map(character=>writingCharacters.find(entry=>entry.level==='al'&&entry.character===character)!).filter(Boolean);
 const added=(record.addedKanji||[]).filter(entry=>!hidden.has(entry.character)&&!base.some(item=>item.character===entry.character)).map(entry=>({...entry,system:'kanji' as const,level:'al' as const,categories:[alLessonLabel(source)]}));
 return [...base,...added];
}
export function editedWritingCharacters(rows:Row[]):WritingCharacter[]{
 const base:WritingCharacter[]=writingCharacters.map(entry=>({...entry,categories:entry.categories?.slice()}));
 for(const system of ['hiragana','katakana'] as const){const record=catalogRecord(rows,kanaDocumentId(system)),hidden=new Set(record.hiddenKana||[]);
  for(let i=base.length-1;i>=0;i--)if(base[i].system===system&&hidden.has(base[i].character))base.splice(i,1);
  for(const added of record.addedKana||[])if(!hidden.has(added.character)&&!base.some(entry=>entry.system===system&&entry.character===added.character))base.push({...added});
 }
 for(const level of ['n5','n4','n3','n2','n1'] as const){const record=catalogRecord(rows,writingDocumentId(level)),hidden=new Set(record.hiddenKanji||[]);
  for(let i=base.length-1;i>=0;i--)if(base[i].level===level&&hidden.has(base[i].character))base.splice(i,1);
  for(const added of record.addedKanji||[])if(!hidden.has(added.character)&&!base.some(entry=>entry.level===level&&entry.character===added.character))base.push({...added,system:'kanji',level,categories:level==='n5'?['Teacher additions']:undefined});
 }
 for(const source of alKanjiLessons){const record=catalogRecord(rows,vocabularyDocumentId('activity-'+source.number)),label=alLessonLabel(source),hidden=new Set(record.hiddenKanji||[]);
  for(const entry of base)if(entry.level==='al'&&hidden.has(entry.character))entry.categories=entry.categories?.filter(category=>category!==label);
  for(const added of record.addedKanji||[])if(!hidden.has(added.character)){
   const existing=base.find(entry=>entry.level==='al'&&entry.character===added.character);
   if(existing){if(!existing.categories?.includes(label))existing.categories=[...existing.categories||[],label];}
   else base.push({...added,system:'kanji',level:'al',categories:[label]});
  }
 }
 return base.filter(entry=>entry.level!=='al'||entry.categories?.length);
}
