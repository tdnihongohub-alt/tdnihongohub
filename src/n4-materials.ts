import materials from './n4-materials.json';
import type { ActivityVocabularyLesson,ActivityWord } from './activity-vocabulary';

// Preserve collection IDs and teacher edits made before these were numbered sets.
// Source document months describe provenance, never a study deadline.
const sourcePartitions=['September','October','November'] as const;
export const n4KanjiMaterials=materials.kanji;
const unique=(words:ActivityWord[])=>[...new Map(words.map(word=>[word.kanji+'\0'+word.hiragana,word])).values()];
export const n4CoreWords=materials.vocabulary as ActivityWord[];
export const n4ExampleWords=unique(n4KanjiMaterials.flatMap(entry=>entry.examples) as ActivityWord[]);
export const n4StudyWords=unique([...n4CoreWords,...n4ExampleWords]);
export const n4Vocabulary:ActivityVocabularyLesson[]=[
 ...Array.from({length:Math.ceil(n4CoreWords.length/100)},(_,index)=>({
  id:'n4-vocabulary-'+(index+1),number:101+index,level:'n4' as const,kind:'core' as const,
  title:'N4 vocabulary · Words '+(index*100+1)+'–'+Math.min((index+1)*100,n4CoreWords.length),
  japanese:'日本語能力試験 N4 · 語彙',icon:'📗',words:n4CoreWords.slice(index*100,(index+1)*100),
 })),
 ...sourcePartitions.map((month,index)=>({
  id:'n4-kanji-'+month.toLowerCase(),number:111+index,level:'n4' as const,kind:'kanji-examples' as const,
  title:'N4 Kanji examples · Set '+(index+1),japanese:'漢字とことば · '+n4KanjiMaterials.filter(entry=>entry.month===month).length+' Kanji',icon:'🈶',
  words:unique(n4KanjiMaterials.filter(entry=>entry.month===month).flatMap(entry=>entry.examples) as ActivityWord[]),
 })),
];
export function n4WordSelection(words:ActivityWord[]){
 const entries=unique(words);
 return {vocabulary:entries.map(word=>word.kanji),vocabularyIds:entries.map(word=>word.id)};
}
