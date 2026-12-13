import { syllabusQuizIds } from './syllabus-resources';
import { withGrammarSyllabus } from './jlpt-grammar';
import { applySyllabusOrder } from './syllabus-order';
import { SyllabusOrder } from './SyllabusOrder';
import { useEffect,useState } from 'react';
import { BookOpen,Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from './store';
import type { Row } from './domain';
import { Modal } from './ui';
import { availableNotes } from './learning-tasks';
import { assignmentReleased } from './assignment-scheduling';
import { assignmentForStudent } from './assignment-audience';
import { isRecordingRemoved } from './recording-removal';
import { linkedSyllabusLesson,lessonFlashcardSets } from './flashcards';
import { LessonNote } from './LessonNote';
import { LessonMedia } from './LessonMedia';
import './flashcards.css';

export function Syllabus({lessons,teacher,batchId,courseId=lessons[0]?.courseId||'',onCreate,onEdit,onQuiz,onFlashcards,onTransfer,onTransferAll}:{lessons:Row[];teacher:boolean;batchId:string;courseId?:string;onCreate:()=>void;onEdit:(lesson:Row)=>void;onQuiz:(quiz:Row)=>void;onFlashcards:(lesson:Row,deckId:string)=>void;onTransfer?:(lesson:Row)=>void;onTransferAll?:(lessons:Row[])=>void}){
 const {data,studentId}=useApp();const [search,setSearch]=useState(''),[selected,setSelected]=useState<Row|null>(null);
 const [watch,setWatch]=useState(''),[arrange,setArrange]=useState(false);
 const [recentOrder,setRecentOrder]=useState<string[]|null>(null);
 useEffect(()=>{setRecentOrder(null);setSearch('');setSelected(null);setArrange(false);},[courseId]);
 const storedOrder=data.settings.find(row=>row.id==='syllabus-order-'+courseId)?.topicIds;
 let cachedOrder:string[]=[];try{cachedOrder=JSON.parse(localStorage.getItem('td-syllabus-order-'+courseId)||'[]');}catch{}
 const order=recentOrder|| (Array.isArray(storedOrder)?storedOrder:Array.isArray(cachedOrder)?cachedOrder:[]);
 const allRows=applySyllabusOrder(withGrammarSyllabus(lessons,courseId).filter(row=>teacher||row.published),order);
 const rows=allRows.filter(l=>`${l.title} ${l.syllabusReading||''} ${l.syllabusRomaji||''} ${l.syllabusMeaning||''} ${l.syllabusMeaningEnglish||''}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
 const note=selected&&linkedSyllabusLesson(selected,'syllabusNoteId',lessons);
 const video=selected&&linkedSyllabusLesson(selected,'syllabusVideoId',lessons);
 const videos=selected?[...(video?[video]:[]),...(selected.syllabusRecordings||[]).map((recording:Row)=>({...selected,id:selected.id+'__'+recording.id,recordingUrl:recording.url,recordingTitle:recording.title,recordingState:'available',recordingHiddenInBatches:[],thumbnailUrl:'',recordingDescription:'',syllabusEmbedded:true}))].filter(item=>item.recordingUrl&&!isRecordingRemoved(item,batchId)):[];
 const quizzes=selected?data.assignments.filter(a=>a.courseId===selected.courseId&&a.kind==='form'&&(syllabusQuizIds(selected).includes(a.id)||a.lessonId===selected.id)&&(teacher||assignmentReleased(a)&&assignmentForStudent(a,data,studentId))):[];
 return <section className="syllabus-panel"><div className="syllabus-heading"><div><span className="eyebrow">学びの地図 · YOUR LEARNING MAP</span><h2>Syllabus & lesson links</h2><p>Select a topic to open its notes, practice and available recording.</p></div>{teacher&&<div className="actions"><button className="button" disabled={!allRows.length} onClick={()=>setArrange(true)}>Arrange order</button>{onTransferAll&&<button className="button" disabled={!allRows.length} onClick={()=>onTransferAll(allRows)}>Transfer syllabus</button>}<button className="button primary" onClick={onCreate}><Plus size={15}/>Add syllabus topic</button></div>}</div><label className="form-field">Find a topic<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Topic, hiragana, romaji or Sinhala meaning"/></label><div className="table-wrap"><table className="syllabus-table"><thead><tr><th>#</th><th>Topic / pattern</th><th>Hiragana</th><th>Meaning</th><th>Lesson</th></tr></thead><tbody>{rows.map((l,i)=><tr key={l.id}><td>{i+1}</td><td><button className="syllabus-topic" onClick={()=>{setSelected(l);setWatch('');}}>{l.title}</button>{l.syllabusRomaji&&<small>{l.syllabusRomaji}</small>}{teacher&&!l.published&&<small>Draft</small>}</td><td lang="ja">{l.syllabusReading||'—'}</td><td lang={l.syllabusMeaning?'si':'en'} className="preserve-lines">{l.syllabusMeaning||l.syllabusMeaningEnglish||'—'}</td><td><button className="button small" onClick={()=>{setSelected(l);setWatch('');}}>Open topic</button>{teacher&&<><button className="text-link" onClick={()=>onEdit(l)}>Edit</button>{onTransfer&&<button className="text-link" onClick={()=>onTransfer(l)}>Transfer / copy</button>}</>}</td></tr>)}</tbody></table></div>{!rows.length&&<p className="pad muted">{teacher?'Your syllabus is blank. Add topics in your own order and link notes, quizzes or videos when ready.':'No published syllabus topics in this view.'}</p>}
 {arrange&&<SyllabusOrder lessons={allRows} courseId={courseId} onSaved={setRecentOrder} onClose={()=>setArrange(false)}/>}
 {selected&&<Modal title={selected.title} onClose={()=>setSelected(null)}><div className="form-body syllabus-topic-content">{selected.syllabusReading&&<p lang="ja" className="syllabus-reading">{selected.syllabusReading}</p>}{(selected.syllabusMeaning||selected.syllabusMeaningEnglish)&&<p lang={selected.syllabusMeaning?'si':'en'} className="preserve-lines">{selected.syllabusMeaning||selected.syllabusMeaningEnglish}</p>}{note&&(teacher?note.hasManagedNotes||note.notes:availableNotes(note))&&<LessonNote lesson={note} defaultOpen/>}{quizzes.map(q=>teacher?<button key={q.id} className="button" onClick={()=>{setSelected(null);onQuiz(q);}}>Edit quiz · {q.title}</button>:<Link key={q.id} className="button primary" to={'/student/assignments?assignment='+encodeURIComponent(q.id)}>Quiz · {q.title}</Link>)}{lessonFlashcardSets(data,selected,teacher).map(deck=><button key={deck.id} className="button" onClick={()=>{setSelected(null);onFlashcards(selected,deck.id);}}>{deck.title}</button>)}{videos.map(item=><section key={item.id}><h3>{item.recordingTitle||item.title}</h3>{watch===item.id?<LessonMedia lesson={item} preview={teacher} batchId={batchId} mediaOnly={!!item.syllabusEmbedded}/>:<button className="button" onClick={()=>setWatch(item.id)}>Watch recording</button>}</section>)}{teacher&&<button className="button" onClick={()=>{setSelected(null);onEdit(selected);}}><BookOpen size={15}/>Edit topic & links</button>}</div></Modal>}
 </section>;
}
