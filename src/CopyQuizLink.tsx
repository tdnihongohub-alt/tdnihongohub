import { useEffect,useState } from 'react';
import { Copy,Check } from 'lucide-react';
import { Modal } from './ui';
import { useApp } from './store';
import { quizShareUrl } from './quiz-sharing';
import type { QuizShareTarget } from './quiz-sharing';
import { isPublicLearning } from './public-learning-access';
import { studentLessonPath } from './public-share';
import { siteOrigin } from './search-metadata';

export function CopyQuizLink({target,title='this quiz',label='Copy quiz link'}:{target:QuizShareTarget;title?:string;label?:string}){
 const {data,identity,notify}=useApp();
 const [copied,setCopied]=useState(false),[manual,setManual]=useState(false),[busy,setBusy]=useState(false);
 const table=target.kind==='lesson'?'lessons':target.kind==='assignment'?'assignments':null;
 const recordId=target.kind==='practice'?'':target.id;
 const row=table?data[table].find(item=>item.id===recordId):null;
 const shareable=(!row||isPublicLearning(data,row))&&(target.kind==='lesson'||target.kind==='assignment');
 const publicLink=shareable&&(!!identity?.teacher||!!row&&isPublicLearning(data,row));
 const buttonLabel=label;
 const url=target.kind==='lesson'&&row&&!shareable?siteOrigin+studentLessonPath(row):quizShareUrl(target.kind==='assignment'?{...target,public:publicLink}:target);
 useEffect(()=>{setCopied(false);},[url]);
 useEffect(()=>{if(!copied)return;const timer=setTimeout(()=>setCopied(false),2500);return()=>clearTimeout(timer);},[copied]);
 async function copy(){setBusy(true);try{
  if(publicLink&&identity?.teacher&&table&&!row)throw Error('Save this lesson or quiz before sharing it.');
  // Published free content is already public; copying does not consume a write.
  try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(url);setCopied(true);}catch{setManual(true);}
 }catch(error){notify(`Could not prepare the shared link: ${(error as Error).message}`);}finally{setBusy(false);}}
 return <><button type="button" className="button small" aria-label={`${label}: ${title}`} disabled={busy} onClick={()=>void copy()}>{copied?<Check size={14}/>:<Copy size={14}/>}<span aria-live="polite">{copied?'Link copied':buttonLabel}</span></button>{manual&&<Modal title="Share class link" onClose={()=>setManual(false)}><div className="pad"><h3>{title}</h3><p>Copy this link and send it to your students.</p><label className="form-field">Class link<input readOnly value={url} onFocus={e=>e.currentTarget.select()} onClick={e=>e.currentTarget.select()}/></label><p className="form-note">{publicLink?'Published lessons and released quizzes open to anyone with their link. An enrolled account is needed to send work for teacher review.':'Students sign in to submit this assignment to their class.'}</p><button type="button" className="button" onClick={()=>setManual(false)}>Done</button></div></Modal>}</>;
}
