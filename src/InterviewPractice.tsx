import { useEffect,useMemo,useRef,useState } from 'react';
import { ChevronLeft,ChevronRight,Mic,MicOff,Search,Volume2 } from 'lucide-react';
import { PublicLayout } from './Public';
import { useSearchParams } from 'react-router-dom';
import jobQuestions from './interview-questions.json';
import studentVisaQuestions from './student-visa-interview-questions.json';
import './interview-practice.css';

type Mode='job'|'student';
type Question={id:number;section:string;ja:string;en?:string;samples:{ja:string;en?:string}[];yourTurn?:string;challenge?:string};
const banks:Record<Mode,Question[]>={job:jobQuestions,student:studentVisaQuestions};
type SpeechResult={results:ArrayLike<ArrayLike<{transcript:string}>>};
type Recognition={lang:string;interimResults:boolean;onresult:((event:SpeechResult)=>void)|null;onerror:((event:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void};
type RecognitionConstructor=new()=>Recognition;
const replies=[['わかりました。','Got it.'],['なるほど。','I see.'],['ありがとうございます。','Thank you.']];

function Portrait({role}:{role:'interviewer'|'candidate'}){
 const interviewer=role==='interviewer';
 return <svg className={'interview-portrait '+role} viewBox="0 0 240 230" role="img" aria-label={interviewer?'Illustration of the interviewer':'Illustration of the candidate'}>
  <circle cx="120" cy="112" r="100" fill={interviewer?'#e6e3fa':'#ffe7eb'}/>
  <circle cx="185" cy="43" r="12" fill={interviewer?'#c8bced':'#f6cbd4'}/><circle cx="45" cy="72" r="6" fill={interviewer?'#c8bced':'#f6cbd4'}/>
  <path d="M38 218c3-43 26-76 82-76s79 33 82 76" fill={interviewer?'#51466f':'#375d78'}/>
  <path d="M87 151l33 46 33-46" fill="#fff9f6"/><path d="M109 151h22l-11 17z" fill={interviewer?'#b881a6':'#d29461'}/>
  <rect x="105" y="126" width="30" height="35" rx="12" fill="#f4c7ab"/>
  <ellipse cx="120" cy="91" rx="49" ry="55" fill="#f4c7ab"/>
  <path d={interviewer?'M70 103c-9-57 20-83 55-83 39 0 61 31 45 87-6-20-10-34-20-43-20 13-43 17-75 12z':'M69 103c-7-50 15-79 52-81 44-2 62 32 50 79-7-16-11-33-18-40-27 14-52 18-78 13z'} fill={interviewer?'#33304b':'#392e37'}/>
  <path d="M97 94h12m22 0h12" stroke="#423442" strokeWidth="3" strokeLinecap="round"/><path d="M112 119q8 7 16 0" fill="none" stroke="#a96668" strokeWidth="3" strokeLinecap="round"/>
  {interviewer&&<><rect x="84" y="87" width="28" height="19" rx="7" fill="none" stroke="#51466f" strokeWidth="3"/><rect x="128" y="87" width="28" height="19" rx="7" fill="none" stroke="#51466f" strokeWidth="3"/><path d="M112 94h16" stroke="#51466f" strokeWidth="3"/></>}
  <path d="M67 208h106" stroke={interviewer?'#9c8bc2':'#86a7bd'} strokeWidth="3" strokeLinecap="round"/>
 </svg>;
}

export function InterviewPractice(){
 const [searchParams,setSearchParams]=useSearchParams();
 const mode:Mode=searchParams.get('type')==='student'?'student':'job';
 const questions=banks[mode];
 const sections=useMemo(()=>[...new Set(questions.map(question=>question.section))],[questions]);
 const [selected,setSelected]=useState(0),[section,setSection]=useState('All sections'),[query,setQuery]=useState(''),[answer,setAnswer]=useState(''),[transcript,setTranscript]=useState(''),[reply,setReply]=useState<[string,string]|null>(null),[message,setMessage]=useState('Select a question and press the speaker to hear it.'),[rate,setRate]=useState(0.9),[listening,setListening]=useState(false);
 const recognition=useRef<Recognition|null>(null),replyIndex=useRef(0);
 const question=questions[selected] as Question;
 const filtered=useMemo(()=>questions.filter(q=>(section==='All sections'||q.section===section)&&(!query||`${q.id} ${q.ja} ${q.en||''}`.toLowerCase().includes(query.toLowerCase()))),[questions,section,query]);
 useEffect(()=>()=>{recognition.current?.stop();window.speechSynthesis?.cancel();},[]);
 const speechAvailable=typeof window!=='undefined'&&'speechSynthesis' in window;
 const micAvailable=typeof window!=='undefined'&&!!((window as unknown as {SpeechRecognition?:RecognitionConstructor;webkitSpeechRecognition?:RecognitionConstructor}).SpeechRecognition||(window as unknown as {webkitSpeechRecognition?:RecognitionConstructor}).webkitSpeechRecognition);
 function speak(text:string){
  if(!speechAvailable){setMessage('Audio playback is unavailable in this browser. You can still read and practise the questions.');return;}
  window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text.replaceAll('＿＿','…'));utterance.lang='ja-JP';utterance.rate=rate;
  const voice=window.speechSynthesis.getVoices().find(voice=>voice.lang.toLowerCase().startsWith('ja'));if(voice)utterance.voice=voice;
  utterance.onerror=()=>setMessage('Japanese speech could not play. Check your device’s Japanese voice settings.');
  window.speechSynthesis.speak(utterance);
 }
 function choose(index:number){recognition.current?.stop();setSelected(index);setAnswer('');setTranscript('');setReply(null);setMessage(`Question ${index+1} selected.`);speak(questions[index].ja);}
 function changeMode(next:Mode){if(next===mode)return;recognition.current?.stop();window.speechSynthesis?.cancel();setSelected(0);setSection('All sections');setQuery('');setAnswer('');setTranscript('');setReply(null);setMessage('Select a question and press the speaker to hear it.');setSearchParams(next==='student'?{type:'student'}:{});}
 function listen(){
  const SpeechRecognition=(window as unknown as {SpeechRecognition?:RecognitionConstructor;webkitSpeechRecognition?:RecognitionConstructor}).SpeechRecognition||(window as unknown as {webkitSpeechRecognition?:RecognitionConstructor}).webkitSpeechRecognition;
  if(!SpeechRecognition)return;
  if(listening){recognition.current?.stop();return;}
  const instance=new SpeechRecognition();recognition.current=instance;instance.lang='ja-JP';instance.interimResults=false;
  instance.onresult=event=>{const words=Array.from(event.results).map(result=>result[0]?.transcript||'').join(' ').trim();setTranscript(words);setAnswer(words);setMessage('Your spoken words appear below. Listen again or try another answer.');};
  instance.onerror=event=>{setListening(false);setMessage(event.error==='not-allowed'?'Microphone permission was not granted. Type your answer instead.':'Speech recognition could not hear the answer. Try again or type it.');};
  instance.onend=()=>setListening(false);try{instance.start();setListening(true);setMessage('Listening to your Japanese answer…');}catch{setListening(false);setMessage('Microphone unavailable. Type your answer instead.');}
 }
 function acknowledge(){const next=replies[replyIndex.current++%replies.length] as [string,string];setReply(next);speak(next[0]);}
 function advance(direction:1|-1){const next=Math.min(questions.length-1,Math.max(0,selected+direction));choose(next);if(direction===1){setReply(['つぎのしつもんです。','Next question.']);speak('わかりました。つぎのしつもんです。'+questions[next].ja);}else speak(questions[next].ja);}
 return <PublicLayout><main className="interview-page container">
  <header className="interview-hero"><div><span className="eyebrow">面接練習 · JAPANESE INTERVIEW PRACTICE</span><h1>Speak with confidence.<br/><em>One question at a time.</em></h1><p>Prepare for a job or student visa interview in Japanese. Listen, choose a sample answer, make it your own, then move to the next question.</p><div className="interview-hero-pills"><span>200 questions</span><span>2 interview paths</span><span>Japanese audio</span><span>Free practice</span></div></div><div className="interview-hero-art" aria-hidden="true"><Portrait role="interviewer"/><Portrait role="candidate"/></div></header>
  <div className="interview-mode-switch" role="group" aria-label="Choose interview type"><button type="button" aria-pressed={mode==='job'} className={mode==='job'?'active':''} onClick={()=>changeMode('job')}><strong>Job interview</strong><span>100 employment questions</span></button><button type="button" aria-pressed={mode==='student'} className={mode==='student'?'active':''} onClick={()=>changeMode('student')}><strong>Student visa interview</strong><span>100 study and visa questions</span></button></div>
  <div className="interview-workspace"><aside className="interview-library" aria-label="Interview questions"><div className="interview-library-heading"><h2>Questions</h2><span>{filtered.length} shown</span></div><label className="interview-search"><Search size={17}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search number or question" aria-label="Search interview questions"/></label><select value={section} onChange={event=>setSection(event.target.value)} aria-label="Filter interview section"><option>All sections</option>{sections.map(name=><option key={name}>{name}</option>)}</select><div className="interview-question-list">{filtered.map(q=><button key={q.id} type="button" className={q.id===question.id?'selected':''} onClick={()=>choose(questions.findIndex(item=>item.id===q.id))}><span>{mode==='job'?q.id-100:q.id}</span><span><strong lang="ja">{q.ja}</strong>{q.en&&<small>{q.en}</small>}</span></button>)}{!filtered.length&&<p>No questions match this search.</p>}</div></aside>
  <section className="interview-stage" aria-label="Interview practice"><div className="interview-stage-meta"><span>QUESTION {selected+1} OF {questions.length}</span><span>{question.section}</span></div><div className="interview-conversation"><article className="interview-bubble interviewer"><Portrait role="interviewer"/><div><span className="interview-person">Interviewer · 面接官</span><button type="button" className="interview-voice" onClick={()=>speak(question.ja)} aria-label="Listen to Japanese interview question"><Volume2 size={19}/> Listen</button><p lang="ja">{question.ja}</p>{question.en&&<small>{question.en}</small>}</div></article><article className="interview-bubble candidate"><div><span className="interview-person">You · 応募者</span><p>Choose an example below, then replace the blanks with your own truthful answer.</p>{answer&&<strong lang="ja" className="interview-current-answer">{answer}</strong>}</div><Portrait role="candidate"/></article>{reply&&<div className="interview-reply" role="status"><strong lang="ja">{reply[0]}</strong><span>{reply[1]}</span></div>}</div>
  <div className="interview-samples"><h2>Three ways to answer</h2><div>{question.samples.map((sample,index)=><div className="interview-sample" key={index}><button type="button" className="interview-sample-select" onClick={()=>{setAnswer(sample.ja);setMessage('Sample selected. Replace the blanks with your own information.');}}><span>{String.fromCharCode(65+index)}</span><strong lang="ja">{sample.ja}</strong>{sample.en&&<small>{sample.en}</small>}</button><button type="button" className="interview-voice icon-only" onClick={()=>speak(sample.ja)} aria-label={`Listen to sample answer ${String.fromCharCode(65+index)}`}><Volume2 size={18}/></button></div>)}</div></div>{question.challenge&&<div className="interview-challenge"><strong>Speaking challenge</strong><span>{question.challenge}</span>{question.yourTurn&&<small>{question.yourTurn}</small>}</div>}
  <label className="interview-answer-label" htmlFor="interview-answer">Your answer in Japanese</label><textarea id="interview-answer" lang="ja" value={answer} onChange={event=>setAnswer(event.target.value)} placeholder="じぶんの こたえを かいてください…" rows={3}/>{transcript&&<p className="interview-transcript">Heard: <span lang="ja">{transcript}</span></p>}
  <div className="interview-controls"><button className="button" type="button" onClick={listen} disabled={!micAvailable}>{listening?<MicOff size={17}/>:<Mic size={17}/>} {listening?'Stop listening':'Speak answer'}</button><button className="button" type="button" onClick={()=>answer?speak(answer):setMessage('Choose or type an answer first.')}><Volume2 size={17}/> Hear my answer</button><button className="button" type="button" onClick={acknowledge}>Interviewer reply</button><label>Voice speed<select value={rate} onChange={event=>setRate(Number(event.target.value))}><option value={0.75}>Slow</option><option value={0.9}>Natural</option><option value={1}>Fast</option></select></label></div>
  <p className="interview-message" role="status">{message}{!micAvailable&&' Microphone transcription is not available in this browser.'}</p><div className="interview-next"><button className="button" disabled={selected===0} onClick={()=>advance(-1)}><ChevronLeft size={17}/> Previous</button><button className="button" onClick={()=>{setReply(['もういちど、れんしゅうしましょう。','Let’s practise once more.']);speak('もういちど、れんしゅうしましょう。'+question.ja);}}>Practise more</button><button className="button primary" disabled={selected===questions.length-1} onClick={()=>advance(1)}>Next question <ChevronRight size={17}/></button></div><p className="interview-privacy">Typed answers are not saved by this site. Microphone transcription is handled by your browser and may use its speech service. This practice does not grade pronunciation.</p></section></div>
 </main></PublicLayout>;
}
