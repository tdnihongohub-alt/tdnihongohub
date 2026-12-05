import { useEffect,useState } from 'react';
import { Check,Copy } from 'lucide-react';
import { useApp } from './store';
import { Modal } from './ui';
import { flashcardShareUrl,shareFlashcardRecord } from './flashcard-sharing';

export function CopyFlashcardLink({deckId}:{deckId:string}){
 const {data,identity,save,notify}=useApp();const deck=data.flashcardDecks.find(d=>d.id===deckId);
 const [busy,setBusy]=useState(false),[copied,setCopied]=useState(false),[manual,setManual]=useState(false);
 const url=flashcardShareUrl(deckId);
 useEffect(()=>{if(!copied)return;const timer=setTimeout(()=>setCopied(false),2500);return()=>clearTimeout(timer);},[copied]);
 if(!identity?.teacher||!deck)return null;
 async function copy(){setBusy(true);try{
  const lesson=data.lessons.find(l=>l.id===deck!.lessonId);
  const shared=shareFlashcardRecord(deck,lesson);
  if(!deck!.publicShare)await save('flashcardDecks',shared);
  try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(url);setCopied(true);}catch{setManual(true);}
 }catch(e){notify((e as Error).message);}finally{setBusy(false);}}
 return <><button type="button" className="button small" disabled={busy||!deck.published} aria-label={'Copy flashcard link: '+deck.title} onClick={()=>void copy()}>{copied?<Check size={14}/>:<Copy size={14}/>}<span aria-live="polite">{copied?'Link copied':deck.publicShare?'Copy flashcard link':'Make public & copy flashcard link'}</span></button>{deck.publicShare&&<button type="button" className="text-link" disabled={busy} onClick={async()=>{setBusy(true);try{await save('flashcardDecks',{...deck,publicShare:false});notify('Public flashcard link disabled. Class access is unchanged.');}catch(e){notify((e as Error).message);}finally{setBusy(false);}}}>Disable public link</button>}{manual&&<Modal title="Share flashcard set" onClose={()=>setManual(false)}><div className="pad"><h3>{deck.title}</h3><p>Anyone with this link can practise this published set. Other class materials stay protected.</p><label className="form-field">Flashcard link<input readOnly value={url} onFocus={e=>e.currentTarget.select()} onClick={e=>e.currentTarget.select()}/></label><button type="button" className="button" onClick={()=>setManual(false)}>Done</button></div></Modal>}</>;
}
