import { useEffect,useState } from 'react';
import { Link,useParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { doc,getDoc } from '@firebase/firestore/lite';
import { publicDb } from './firebase';
import { useApp } from './store';
import { PublicLayout } from './Public';
import { FlashcardPractice } from './KanjiFlashcards';
import { brandDefaults } from './brand';
import { safeLink } from './domain';
import type { Row } from './domain';
import { publicFlashcardsReady } from './flashcard-sharing';
import { isPublicLearning } from './public-learning-access';
import { readPublicLearningRecord } from './public-learning-reader';
import { loadSharedCopy } from './shared-offline';
import { SharedLearningTools,SharedOfflineStatus } from './SharedLearningTools';
import './public-shared-learning.css';

export function SharedFlashcards(){
 const {id=''}=useParams();const {data,demo}=useApp();const [deck,setDeck]=useState<Row|null>(null),[loading,setLoading]=useState(true),[cached,setCached]=useState(false);
 const brand={...brandDefaults,...data.settings.find(s=>s.id==='brand')};
 useEffect(()=>{let active=true;setLoading(true);setDeck(null);setCached(false);async function load(){try{
  let row:Row|null=null;
  if(demo){const found=data.flashcardDecks.find(d=>d.id===id);row=found&&isPublicLearning(data,found)?{...found,publicFree:true}:null;if(!data.lessons.some(l=>l.id===row?.lessonId&&l.published&&isPublicLearning(data,l)))row=null;}
  else {const result=await loadSharedCopy('flashcards',id,async()=>readPublicLearningRecord('flashcards',id));row=result.copy?.record||null;if(active)setCached(result.cached);}
  if(active)setDeck(publicFlashcardsReady(row)?row:null);
 }catch{if(active)setDeck(null);}finally{if(active)setLoading(false);}}void load();const reconnect=()=>{void load();};window.addEventListener('online',reconnect);return()=>{active=false;window.removeEventListener('online',reconnect);};},[id,demo]);
 return <PublicLayout><main className="container section shared-learning-page"><header className="shared-learning-header"><span className="eyebrow">TD NIHONGO HUB · SHARED FLASHCARDS</span><h1>{loading?'Opening your flashcards…':deck?.title||'This flashcard link is unavailable'}</h1><p>{deck?'Flip, learn and practise Japanese words, readings and Sinhala meanings.':'The teacher may still be preparing this set or may have disabled its public link.'}</p><div className="shared-brand-links"><Link className="button" to="/">TD Nihongo HUB website</Link><a className="button" href={safeLink(brand.whatsappChannel||'')||brandDefaults.whatsappChannel} target="_blank" rel="noopener noreferrer">WhatsApp channel</a></div></header>{!loading&&!demo&&<SharedOfflineStatus cached={cached} available={!!deck}/>} {deck?<article className="shared-learning-card"><div className="shared-learning-card-head"><BookOpen size={22}/>Shared flashcards · no enrolment needed</div><p className="pad form-note">Your practice score stays in this session. Sign in to your class to use its completion ticks.</p><FlashcardPractice key={deck.id} deck={deck}/></article>:!loading&&<div className="shared-fallback"><Link className="button primary" to="/courses?access=Free">Explore free courses</Link></div>}</main><SharedLearningTools/></PublicLayout>;
}
