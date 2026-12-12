import { useState } from 'react';
import { Plus,Trash2 } from 'lucide-react';
import { uid } from './domain';
import type { ActivityVocabularyLesson,ActivityWord } from './activity-vocabulary';
import type { WritingCharacter,KanjiLevel,KanaGroup } from './writing-characters';
import { catalogRecord,validateCustomKanji,validateVocabularyWord,vocabularyDocumentId,writingDocumentId,kanaDocumentId } from './vocabulary-catalog';
import type { VocabularyCatalogRecord,CustomKanji,CustomKana } from './vocabulary-catalog';
import { Modal } from './ui';
import { useApp } from './store';

type Update=(row:VocabularyCatalogRecord)=>Promise<void>;
type CatalogProps={rows:VocabularyCatalogRecord[];update:Update};

export function VocabularyWordManager({group,rows,update}:CatalogProps&{group:ActivityVocabularyLesson}){
 const {notify}=useApp(),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [word,setWord]=useState({kanji:'',hiragana:'',meaning:'',english:''});
 const record=catalogRecord(rows,vocabularyDocumentId(group.id));
 const hidden=group.words.filter(item=>record.hiddenWords?.includes(item.id));
 async function add(event:React.FormEvent){event.preventDefault();setBusy(true);setError('');try{
  const next:ActivityWord={...word,id:uid('VOC-'),kanji:word.kanji.trim(),hiragana:word.hiragana.trim(),meaning:word.meaning.trim(),english:word.english.trim()};
  validateVocabularyWord(next,[...group.words,...record.addedWords||[]]);
  await update({...record,addedWords:[...record.addedWords||[],next]});
  setWord({kanji:'',hiragana:'',meaning:'',english:''});setOpen(false);notify('Vocabulary word added to this lesson.');
 }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 async function restore(id:string){setBusy(true);setError('');try{await update({...record,hiddenWords:(record.hiddenWords||[]).filter(item=>item!==id)});notify('Word restored.');}catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 return <><button type="button" className="button small" onClick={()=>{setOpen(true);setError('');}}><Plus size={15}/>Manage vocabulary</button>
  {open&&<Modal title={'Vocabulary · '+group.title} onClose={()=>setOpen(false)}><form onSubmit={event=>void add(event)}><div className="form-body vocabulary-editor-form"><p className="form-note">Add a word to this lesson. Students will see it here and in flashcard practice. The teacher can also use it in notes and quizzes.</p><label>Japanese word<input required maxLength={40} lang="ja" value={word.kanji} onChange={event=>setWord({...word,kanji:event.target.value})}/></label><label>Hiragana reading<input required maxLength={100} lang="ja" value={word.hiragana} onChange={event=>setWord({...word,hiragana:event.target.value})}/></label><label>Sinhala meaning<input required maxLength={200} lang="si" value={word.meaning} onChange={event=>setWord({...word,meaning:event.target.value})}/></label><label>English search term (optional)<input maxLength={100} value={word.english} onChange={event=>setWord({...word,english:event.target.value})}/></label>{hidden.length>0&&<div className="vocabulary-editor-hidden"><strong>Removed book words</strong>{hidden.map(item=><div key={item.id}><span lang="ja">{item.kanji} · {item.hiragana}</span><button type="button" disabled={busy} className="button small" onClick={()=>void restore(item.id)}>Restore</button></div>)}</div>}{error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={()=>setOpen(false)}>Close</button><button disabled={busy} className="button primary">{busy?'Saving…':'Add word'}</button></div></form></Modal>}
 </>;
}

// The row control is separate so teachers can remove a word without opening the add form.
export function VocabularyRemoveButton({word,group,rows,update}:CatalogProps&{word:ActivityWord;group:ActivityVocabularyLesson}){
 const {notify}=useApp(),[busy,setBusy]=useState(false);
 async function remove(){if(!confirm(`Remove “${word.kanji}” from this lesson?`))return;setBusy(true);try{
  const record=catalogRecord(rows,vocabularyDocumentId(group.id)),added=(record.addedWords||[]).some(item=>item.id===word.id);
  await update({...record,addedWords:added?(record.addedWords||[]).filter(item=>item.id!==word.id):record.addedWords||[],hiddenWords:added?record.hiddenWords||[]:[...new Set([...(record.hiddenWords||[]),word.id])]});notify('Word removed from this lesson.');
 }catch(cause){notify('Could not remove word: '+(cause as Error).message);}finally{setBusy(false);}}
 return <button type="button" className="vocabulary-remove-button" disabled={busy} aria-label={'Remove '+word.kanji+' from lesson'} onClick={()=>void remove()}><Trash2 size={15}/></button>;
}

export function KanjiManager({level,group,entries,rows,update}:CatalogProps&{level:KanjiLevel;group?:ActivityVocabularyLesson;entries:WritingCharacter[]}){
 const {notify}=useApp(),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [kanji,setKanji]=useState<CustomKanji>({character:'',reading:'',meaning:''});
 const id=level==='al'?vocabularyDocumentId(group?.id||'activity-1'):writingDocumentId(level);
 const record=catalogRecord(rows,id);
 async function add(event:React.FormEvent){event.preventDefault();setBusy(true);setError('');try{
  const next={character:kanji.character.trim(),reading:kanji.reading.trim(),meaning:kanji.meaning.trim()};
  validateCustomKanji(next,entries);
  await update({...record,addedKanji:[...record.addedKanji||[],next]});setKanji({character:'',reading:'',meaning:''});notify('Kanji added to this study set.');
 }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 async function remove(character:string){if(!confirm(`Remove “${character}” from this study set?`))return;setBusy(true);setError('');try{
  const added=(record.addedKanji||[]).some(item=>item.character===character);
  await update({...record,addedKanji:added?(record.addedKanji||[]).filter(item=>item.character!==character):record.addedKanji||[],hiddenKanji:added?record.hiddenKanji||[]:[...new Set([...(record.hiddenKanji||[]),character])]});notify('Kanji removed from this study set.');
 }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 async function restore(character:string){setBusy(true);setError('');try{await update({...record,hiddenKanji:(record.hiddenKanji||[]).filter(item=>item!==character)});notify('Kanji restored.');}catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 return <><button type="button" className="button small" onClick={()=>{setOpen(true);setError('');}}><Plus size={15}/>Manage Kanji</button>{open&&<Modal title={'Kanji · '+(group?.title||level.toUpperCase())} onClose={()=>setOpen(false)}><form onSubmit={event=>void add(event)}><div className="form-body vocabulary-editor-form"><p className="form-note">Add one Kanji at a time. Students can review and trace it. Stroke animation appears when a drawing is available.</p><label>Kanji character<input required maxLength={2} lang="ja" value={kanji.character} onChange={event=>setKanji({...kanji,character:event.target.value})}/></label><label>Reading<input required maxLength={100} lang="ja" value={kanji.reading} onChange={event=>setKanji({...kanji,reading:event.target.value})}/></label><label>Sinhala meaning<input required maxLength={200} lang="si" value={kanji.meaning} onChange={event=>setKanji({...kanji,meaning:event.target.value})}/></label><div className="vocabulary-editor-kanji"><strong>In this study set · {entries.length}</strong><div>{entries.map(entry=><span key={entry.character}><b lang="ja">{entry.character}</b><button type="button" disabled={busy} aria-label={'Remove Kanji '+entry.character} onClick={()=>void remove(entry.character)}><Trash2 size={13}/></button></span>)}</div></div>{(record.hiddenKanji||[]).length>0&&<div className="vocabulary-editor-hidden"><strong>Removed Kanji</strong>{(record.hiddenKanji||[]).map(character=><div key={character}><span lang="ja">{character}</span><button type="button" disabled={busy} className="button small" onClick={()=>void restore(character)}>Restore</button></div>)}</div>}{error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={()=>setOpen(false)}>Close</button><button className="button primary" disabled={busy}>{busy?'Saving…':'Add Kanji'}</button></div></form></Modal>}</>;
}

export function KanaManager({system,entries,rows,update}:CatalogProps&{system:'hiragana'|'katakana';entries:WritingCharacter[]}){
 const {notify}=useApp(),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [draft,setDraft]=useState<CustomKana>({character:'',reading:'',system,kanaGroup:'basic'});
 const record=catalogRecord(rows,kanaDocumentId(system));
 async function add(event:React.FormEvent){event.preventDefault();const next={...draft,system,character:draft.character.trim(),reading:draft.reading.trim()};
  const allowed=system==='hiragana'?/^[\u3040-\u309f]{1,2}$/u:/^[\u30a0-\u30ff]{1,2}$/u;
  if(!allowed.test(next.character)||!next.reading||next.reading.length>60||entries.some(item=>item.character===next.character)){setError('Enter one or two new Kana characters and a reading.');return;}
  setBusy(true);setError('');try{await update({...record,addedKana:[...record.addedKana||[],next]});setDraft({character:'',reading:'',system,kanaGroup:'basic'});notify('Kana added to writing practice.');}
  catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }
 async function remove(character:string){if(!confirm(`Remove “${character}” from ${system} practice?`))return;setBusy(true);try{const added=(record.addedKana||[]).some(item=>item.character===character);await update({...record,addedKana:added?(record.addedKana||[]).filter(item=>item.character!==character):record.addedKana||[],hiddenKana:added?record.hiddenKana||[]:[...new Set([...(record.hiddenKana||[]),character])]});notify('Kana removed.');}catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 async function restore(character:string){setBusy(true);try{await update({...record,hiddenKana:(record.hiddenKana||[]).filter(item=>item!==character)});notify('Kana restored.');}catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 return <><button type="button" className="button small" onClick={()=>{setOpen(true);setError('');}}><Plus size={15}/>Manage {system==='hiragana'?'Hiragana':'Katakana'}</button>{open&&<Modal title={'Manage '+(system==='hiragana'?'Hiragana':'Katakana')} onClose={()=>setOpen(false)}><form onSubmit={event=>void add(event)}><div className="form-body vocabulary-editor-form"><p className="form-note">Add or remove writing cards. A new card can be traced even when a stroke drawing is unavailable.</p><label>Kana<input required maxLength={2} lang="ja" value={draft.character} onChange={event=>setDraft({...draft,character:event.target.value})}/></label><label>Reading<input required maxLength={60} value={draft.reading} onChange={event=>setDraft({...draft,reading:event.target.value})}/></label><label>Sound group<select value={draft.kanaGroup} onChange={event=>setDraft({...draft,kanaGroup:event.target.value as KanaGroup})}><option value="basic">Basic</option><option value="voiced">Voiced</option><option value="combinations">Combinations</option><option value="small">Small Kana</option></select></label><div className="vocabulary-editor-kanji"><strong>Current cards · {entries.length}</strong><div>{entries.map(entry=><span key={entry.character}><b lang="ja">{entry.character}</b><button type="button" disabled={busy} aria-label={'Remove '+entry.character} onClick={()=>void remove(entry.character)}><Trash2 size={13}/></button></span>)}</div></div>{(record.hiddenKana||[]).length>0&&<div className="vocabulary-editor-hidden"><strong>Removed Kana</strong>{record.hiddenKana?.map(character=><div key={character}><span lang="ja">{character}</span><button type="button" className="button small" disabled={busy} onClick={()=>void restore(character)}>Restore</button></div>)}</div>}{error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={()=>setOpen(false)}>Close</button><button type="submit" className="button primary" disabled={busy}>{busy?'Saving…':'Add Kana'}</button></div></form></Modal>}</>;
}
