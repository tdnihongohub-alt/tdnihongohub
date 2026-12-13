import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen,Search } from 'lucide-react';
import { useApp } from './store';
import { Modal,PageHead,Panel } from './ui';
import { NoteContent } from './ProtectedNotes';
import type { Row } from './domain';
import catalog from './textbook-catalog.json';
import './textbook-drafts.css';

export function TextbookDrafts(){
 const {data,readLessonNote}=useApp();
 const [grade,setGrade]=useState('all'),[chapter,setChapter]=useState('all'),[kind,setKind]=useState('all'),[search,setSearch]=useState('');
 const [selected,setSelected]=useState<typeof catalog[number]|null>(null),[note,setNote]=useState<Row|null>(null),[error,setError]=useState('');
 const rows=catalog.filter(row=>(grade==='all'||String(row.grade)===grade)&&(chapter==='all'||String(row.chapter)===chapter)&&(kind==='all'||row.tags.includes(kind))&&(!search||JSON.stringify(row).toLowerCase().includes(search.toLowerCase())));
 const kinds=[...new Set(catalog.flatMap(row=>row.tags))];
 async function preview(row:typeof catalog[number]){
  setSelected(row);setNote(null);setError('');
  try{const value=await readLessonNote(row.id);if(!value)throw Error('The saved draft could not be found.');setNote(value);}
  catch(cause){const message=(cause as Error).message;setError(/quota|resource-exhausted/i.test(message)?'Firebase’s reading quota is exhausted. The draft is saved; try opening it again when database reads are available.':message);}
 }
 return <><PageHead title="Grade 12 & 13 textbooks" description="Model texts, Kaiwa, vocabulary, culture, comprehension, grammar, revision and literature — organised from the supplied scans."><Link className="button primary" to="/teacher/modules/al?batch=d0b03247-3bb&tab=weeks">Open AL TextBook Lessons</Link></PageHead>
 <div className="notice-bar">548 source pages · 186 draft lesson parts. Extracted text includes scan noise and handwritten annotations. Compare each part with its source images, correct the text, then publish. Japanese speakers read the saved text.</div>
 <Panel><div className="toolbar"><label><Search size={15}/><input aria-label="Search textbook drafts" placeholder="Search title or PDF page…" value={search} onChange={event=>setSearch(event.target.value)}/></label><select aria-label="Textbook grade" value={grade} onChange={event=>{setGrade(event.target.value);setChapter('all');}}><option value="all">Both textbooks</option><option value="12">Grade 12</option><option value="13">Grade 13</option></select><select aria-label="Textbook chapter" value={chapter} onChange={event=>setChapter(event.target.value)}><option value="all">All chapters</option>{[...new Map(catalog.filter(row=>grade==='all'||String(row.grade)===grade).map(row=>[row.chapter,row.chapterTitle])).entries()].sort((a,b)=>a[0]-b[0]).map(([number,title])=><option key={number} value={number}>{title}</option>)}</select><select aria-label="Textbook content type" value={kind} onChange={event=>setKind(event.target.value)}><option value="all">All content types</option>{kinds.map(value=><option key={value}>{value}</option>)}</select><span>{rows.length} lesson parts</span></div>
 <div className="textbook-draft-list">{rows.map(row=>{const live=data.lessons.find(lesson=>lesson.id===row.id);return <article key={row.id}><BookOpen size={22}/><div><small>GRADE {row.grade} · {row.chapterTitle}</small><h3>{row.title}</h3><p>PDF pages {row.pages.join(', ')} · {row.tags.join(' · ')||'Source & reading'}</p><span>{live?.published?'Published':'Draft · review required'}</span></div><div className="actions"><button type="button" className="button small" onClick={()=>void preview(row)}>Preview & listen</button><Link className="button small" to={'/teacher/lessons?edit='+encodeURIComponent(row.id)}>Edit draft</Link></div></article>;})}</div></Panel>
 {selected&&<Modal title={selected.title} onClose={()=>setSelected(null)}><div className="pad"><p className="form-note">Source images are attached below each page’s text. Review the Japanese before publishing or using it for listening practice.</p>{error?<p className="error" role="alert">{error}</p>:note?<NoteContent note={note}/>:<p role="status">Loading textbook notes…</p>}</div></Modal>}
 </>;
}
