import { useEffect,useState } from 'react';
import { Check,Copy } from 'lucide-react';
import { useApp } from './store';
import { Modal } from './ui';
import { flashcardShareUrl,shareFlashcardRecord } from './flashcard-sharing';
import { isPublicLearning } from './public-learning-access';
import { studentLessonPath } from './public-share';
import { siteOrigin } from './search-metadata';

export function CopyFlashcardLink({deckId}:{deckId:string}){
 const {data,identity,notify}=useApp();const deck=data.flashcardDecks.find(d=>d.id===deckId);
 const [busy,setBusy]=useState(false),[copied,setCopied]=useState(false),[manual,setManual]=useState(false);
 const lesson=data.lessons.find(l=>l.id===deck?.lessonId),publicSet=!!deck&&isPublicLearning(data,deck);
 const url=!publicSet&&lesson?siteOrigin+studentLessonPath(lesson)+'&flashcards='+encodeURIComponent(deckId):flashcardShareUrl(deckId);
 useEffect(()=>{if(!copied)return;const timer=setTimeout(()=>setCopied(false),2500);return()=>clearTimeout(timer);},[copied]);
 if(!identity?.teacher||!deck)return null;
 async function copy(){setBusy(true);try{
  shareFlashcardRecord(deck,lesson);
  // Copying a free link does not change enrolment or write visibility flags.
  try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(url);setCopied(true);}catch{setManual(true);}
 }catch(e){notify((e as Error).message);}finally{setBusy(false);}}
 return <><button type="button" className="button small" disabled={busy||!deck.published} aria-label={'Copy flashcard link: '+deck.title} onClick={()=>void copy()}>{copied?<Check size={14}/>:<Copy size={14}/>}<span aria-live="polite">{copied?'Link copied':!publicSet?'Copy paid-class link':deck.publicShare?'Copy flashcard link':'Copy flashcard link'}</span></button>{manual&&<Modal title="Share flashcard set" onClose={()=>setManual(false)}><div className="pad"><h3>{deck.title}</h3><p>{publicSet?'Anyone can practise this free set.':'This paid set requires sign-in and teacher approval.'}</p><label className="form-field">Flashcard link<input readOnly value={url} onFocus={e=>e.currentTarget.select()} onClick={e=>e.currentTarget.select()}/></label><button type="button" className="button" onClick={()=>setManual(false)}>Done</button></div></Modal>}</>;
}
