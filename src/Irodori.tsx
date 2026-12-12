import { useMemo, useState } from 'react';
import { BookOpen, Headphones, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { PublicLayout } from './Public';
import { useApp } from './store';
import { Modal } from './ui';
import { usePublicPracticeLibrary } from './use-public-practice-library';
import { safeLink, uid } from './domain';
import type { Row } from './domain';
import officialLessons from './irodori-catalog.json';
import './irodori.css';

type Level = 'starter' | 'elementary01' | 'elementary02' | 'pre-intermediate';
type Lesson = { id:string; level:Level; number:number; topic:string; title:string; pdfUrl:string; audioPageUrl:string; tracks:string[] };
type Library = Row & { id:'irodoriLibrary'; overrides?:Lesson[]; hiddenIds?:string[] };
const levels:{id:Level;label:string;sub:string}[] = [
 {id:'starter',label:'Starter',sub:'A1 · はじめの一歩'},
 {id:'elementary01',label:'Elementary 1',sub:'A2 · 初級 1'},
 {id:'elementary02',label:'Elementary 2',sub:'A2 · 初級 2'},
 {id:'pre-intermediate',label:'Pre-Intermediate',sub:'A2/B1 · 初中級'},
];
const blank=(level:Level):Lesson=>({id:'',level,number:19,topic:'',title:'',pdfUrl:'',audioPageUrl:'',tracks:[]});
const validUrl=(value:string)=>!value||!!safeLink(value)&&value.startsWith('https://');
export function mergedIrodoriLessons(library:Library | undefined):Lesson[]{
 const overrides=new Map((library?.overrides||[]).map(lesson=>[lesson.id,lesson]));
 return [...officialLessons as Lesson[],...(library?.overrides||[]).filter(lesson=>lesson.id.startsWith('IRO-'))]
  .filter(lesson=>!library?.hiddenIds?.includes(lesson.id))
  .map(lesson=>overrides.get(lesson.id)||lesson)
  .sort((a,b)=>levels.findIndex(level=>level.id===a.level)-levels.findIndex(level=>level.id===b.level)||a.number-b.number||a.title.localeCompare(b.title));
}
export function Irodori(){
 const {identity,notify}=useApp();
 const {row:current,update:persist}=usePublicPracticeLibrary<Library>('irodoriLibrary');
 const lessons=useMemo(()=>mergedIrodoriLessons(current),[current]);
 const [level,setLevel]=useState<Level>('starter'),[selectedId,setSelectedId]=useState('starter-1'),[trackIndex,setTrackIndex]=useState(0);
 const [editing,setEditing]=useState<Lesson|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const selected=lessons.find(lesson=>lesson.id===selectedId&&lesson.level===level)||lessons.find(lesson=>lesson.level===level);
 const inLevel=lessons.filter(lesson=>lesson.level===level);
 async function removeLesson(lesson:Lesson){
  if(!confirm(`Remove “${lesson.title}” from the Irodori page? You can restore it later.`))return;
  setBusy(true);
  try{await persist({id:'irodoriLibrary',overrides:current?.overrides||[],hiddenIds:[...new Set([...(current?.hiddenIds||[]),lesson.id])]});notify('Lesson removed from the public Irodori page.');}
  catch(cause){notify((cause as Error).message);}finally{setBusy(false);}
 }
 async function restore(id:string){
  setBusy(true);
  try{await persist({id:'irodoriLibrary',overrides:current?.overrides||[],hiddenIds:(current?.hiddenIds||[]).filter(value=>value!==id)});notify('Irodori lesson restored.');}
  catch(cause){notify((cause as Error).message);}finally{setBusy(false);}
 }
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(!editing)return;
  const lesson={...editing,id:editing.id||uid('IRO-'),title:editing.title.trim(),topic:editing.topic.trim(),pdfUrl:editing.pdfUrl.trim(),audioPageUrl:editing.audioPageUrl.trim(),tracks:editing.tracks.map(url=>url.trim()).filter(Boolean)};
  if(!lesson.title||!lesson.topic||!Number.isInteger(lesson.number)||lesson.number<1||lesson.number>99){setError('Add a topic, title and lesson number from 1 to 99.');return;}
  if(![lesson.pdfUrl,lesson.audioPageUrl,...lesson.tracks].every(validUrl)){setError('Use full HTTPS links for PDFs and audio.');return;}
  if(!lesson.pdfUrl&&!lesson.tracks.length&&!lesson.audioPageUrl){setError('Add a PDF or listening link.');return;}
  if(lessons.some(item=>item.id!==lesson.id&&item.level===lesson.level&&item.title.toLowerCase()===lesson.title.toLowerCase())){setError('This lesson title already exists in this level. Edit the existing lesson.');return;}
  setBusy(true);setError('');
  try{
   const overrides=[...(current?.overrides||[]).filter(item=>item.id!==lesson.id),lesson];
   await persist({id:'irodoriLibrary',overrides,hiddenIds:(current?.hiddenIds||[]).filter(id=>id!==lesson.id)});
   setLevel(lesson.level);setSelectedId(lesson.id);setTrackIndex(0);setEditing(null);notify('Irodori lesson saved.');
  }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}
 }
 return <PublicLayout><main className="irodori-page container">
  <header className="irodori-hero"><span className="eyebrow">いろどり · JAPANESE FOR LIFE IN JAPAN</span><h1>Read a lesson.<br/><em>Listen and speak.</em></h1><p>Choose a level and practise with the Japan Foundation’s official lesson PDFs and audio. Your teacher can add their own lesson links here too.</p><div className="irodori-credit">Official Irodori resources © The Japan Foundation. PDFs and audio open from their original site.</div></header>
  <nav className="irodori-levels" aria-label="Irodori level">{levels.map(item=><button key={item.id} type="button" className={level===item.id?'active':''} aria-pressed={level===item.id} onClick={()=>{setLevel(item.id);setSelectedId('');setTrackIndex(0);}}><strong>{item.label}</strong><span>{item.sub}</span></button>)}</nav>
  {identity?.teacher&&<div className="irodori-teacher"><strong>Teacher controls</strong><span>Edit a lesson’s links, add your own lesson, or hide one from students.</span><button type="button" className="button small" onClick={()=>{setEditing(blank(level));setError('');}}><Plus size={16}/>Add lesson</button>{(current?.hiddenIds||[]).length>0&&<details><summary>{current?.hiddenIds?.length} hidden lessons</summary>{current?.hiddenIds?.map(id=><div key={id}><span>{(officialLessons as Lesson[]).find(item=>item.id===id)?.title||current?.overrides?.find(item=>item.id===id)?.title||id}</span><button className="button small" type="button" disabled={busy} onClick={()=>void restore(id)}><RotateCcw size={14}/>Restore</button></div>)}</details>}</div>}
  <div className="irodori-workspace"><aside className="irodori-list" aria-label="Irodori lessons"><h2>{levels.find(item=>item.id===level)?.label} lessons <span>{inLevel.length}</span></h2>{inLevel.map(lesson=><button type="button" key={lesson.id} className={selected?.id===lesson.id?'selected':''} onClick={()=>{setSelectedId(lesson.id);setTrackIndex(0);}}><b>{String(lesson.number).padStart(2,'0')}</b><span><small>{lesson.topic}</small><strong>{lesson.title}</strong></span></button>)}{!inLevel.length&&<p>No lessons in this level yet.</p>}</aside>
  <section className="irodori-detail">{selected?<><div className="irodori-detail-top"><span className="eyebrow">LESSON {selected.number} · {selected.topic}</span><h2>{selected.title}</h2>{identity?.teacher&&<div className="actions"><button type="button" className="button small" onClick={()=>{setEditing({...selected});setError('');}}><Pencil size={15}/>Edit</button><button type="button" className="button small" disabled={busy} onClick={()=>void removeLesson(selected)}><Trash2 size={15}/>Remove</button></div>}</div><div className="irodori-resource-cards">{selected.pdfUrl&&<a className="irodori-resource-card" href={selected.pdfUrl} target="_blank" rel="noopener noreferrer"><BookOpen size={24}/><strong>Read the lesson PDF</strong><span>Open the official lesson book ↗</span></a>}{selected.audioPageUrl&&<a className="irodori-resource-card" href={selected.audioPageUrl} target="_blank" rel="noopener noreferrer"><Headphones size={24}/><strong>Official listening page</strong><span>All audio on the Japan Foundation site ↗</span></a>}</div>{selected.tracks.length>0?<div className="irodori-player"><div><Headphones size={21}/><strong>Listen here</strong><span>{selected.tracks.length} short tracks</span></div><label>Choose a track<select value={Math.min(trackIndex,selected.tracks.length-1)} onChange={event=>setTrackIndex(Number(event.target.value))}>{selected.tracks.map((url,index)=><option value={index} key={url}>Track {index+1} · {decodeURIComponent(url.split('/').pop()||'audio')}</option>)}</select></label><audio key={selected.id+':'+trackIndex} controls preload="none" src={selected.tracks[Math.min(trackIndex,selected.tracks.length-1)]}>Your browser cannot play this audio.</audio><p>Listen once, then repeat the sentence aloud. Use the PDF to follow along.</p></div>:<p className="form-note">Open the official listening page for this lesson’s audio.</p>}</>:<div className="irodori-empty">Choose a lesson to read and listen.</div>}</section></div>
  {editing&&<Modal title={editing.id?'Edit Irodori lesson':'Add Irodori lesson'} onClose={()=>setEditing(null)}><form onSubmit={event=>void submit(event)}><div className="form-body irodori-editor"><label>Level<select value={editing.level} onChange={event=>setEditing({...editing,level:event.target.value as Level})}>{levels.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label><label>Lesson number<input type="number" min={1} max={99} required value={editing.number} onChange={event=>setEditing({...editing,number:Number(event.target.value)})}/></label><label>Topic<input required maxLength={120} value={editing.topic} onChange={event=>setEditing({...editing,topic:event.target.value})}/></label><label>Lesson title<input required maxLength={200} value={editing.title} onChange={event=>setEditing({...editing,title:event.target.value})}/></label><label>PDF link<input type="url" placeholder="https://…/lesson.pdf" value={editing.pdfUrl} onChange={event=>setEditing({...editing,pdfUrl:event.target.value})}/></label><label>Official listening page (optional)<input type="url" value={editing.audioPageUrl} onChange={event=>setEditing({...editing,audioPageUrl:event.target.value})}/></label><label className="wide">Direct MP3 links, one per line<textarea rows={6} value={editing.tracks.join('\n')} onChange={event=>setEditing({...editing,tracks:event.target.value.split('\n')})}/></label><p className="form-note wide">The PDF and audio stay at their source. Students can open the PDF and play direct MP3 links on this page.</p>{error&&<p className="error wide" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" onClick={()=>setEditing(null)}>Cancel</button><button type="submit" className="button primary" disabled={busy}>{busy?'Saving…':'Save lesson'}</button></div></form></Modal>}
 </main></PublicLayout>;
}
