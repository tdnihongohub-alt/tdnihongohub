import type { Row } from './domain';
import { siteOrigin } from './search-metadata';
import { validateCards } from './flashcards';

export function flashcardShareUrl(id:string){
 if(!id.trim()||/[\x00-\x1f]/.test(id))throw Error('Save the flashcard set before sharing it.');
 return siteOrigin+'/share/flashcards/'+encodeURIComponent(id);
}
export function publicFlashcardsReady(deck:Row|null|undefined){
 if(!deck?.published||deck.publicPaid===true||!deck.publicFree&&!deck.publicShare)return false;
 try{validateCards(deck.cards);return true;}catch{return false;}
}
export function shareFlashcardRecord(deck:Row|undefined,lesson:Row|undefined){
 if(!deck||!lesson||deck.lessonId!==lesson.id)throw Error('Save this flashcard set before sharing it.');
 if(!deck.published||!lesson.published)throw Error('Publish both the flashcard set and its lesson before sharing.');
 validateCards(deck.cards);
 return {...deck,publicShare:true};
}
