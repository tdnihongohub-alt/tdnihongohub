import { lessonActivityIds } from './lesson-activities';
import type { Data,Row,Table } from './domain';
export type KanjiCard={id:string;kanji:string;hiragana:string;meaning:string;meaningLanguage?:string};
export const numberCards:KanjiCard[]=[['一','いち','එක'],['二','に','දෙක'],['三','さん','තුන'],['四','よん','හතර'],['五','ご','පහ'],['六','ろく','හය'],['七','なな','හත'],['八','はち','අට'],['九','きゅう','නවය'],['十','じゅう','දහය']].map(([kanji,hiragana,meaning],i)=>({id:'number-'+i,kanji,hiragana,meaning}));
export function validateCards(cards:KanjiCard[],draft=false){
 if(!Array.isArray(cards)||!draft&&!cards.length||cards.length>100)throw Error('Add between 1 and 100 flashcards.');
 const ids=new Set<string>();
 return cards.map(c=>{
  if(!c.id||ids.has(c.id))throw Error('Each flashcard needs a unique ID.');ids.add(c.id);
  const card={id:c.id,kanji:String(c.kanji||'').trim(),hiragana:String(c.hiragana||'').trim(),meaning:String(c.meaning||'').trim(),...(c.meaningLanguage==='en'?{meaningLanguage:'en'}:{})};
  if(!draft&&(!card.kanji||!card.hiragana||!card.meaning))throw Error('Each card needs kanji, a hiragana reading and a Sinhala meaning.');
  if(card.kanji.length>40||card.hiragana.length>100||card.meaning.length>200)throw Error('Keep kanji within 40 characters, readings within 100 and meanings within 200.');
  return card;
 });
}
export function shuffle<T>(items:T[],random=Math.random){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
export function kanjiOptions(cards:KanjiCard[],target:KanjiCard,random=Math.random,prompt?:'hiragana'|'meaning'){
 const others=[...new Set(cards.filter(c=>c.kanji!==target.kanji&&(!prompt||c[prompt]!==target[prompt])).map(c=>c.kanji))];
 return shuffle([target.kanji,...shuffle(others,random).slice(0,3)],random);
}
export function practiceAnswer(target:KanjiCard,value:string|null,deadline:number,now:number,field:'kanji'|'hiragana'|'meaning'='kanji'){
 const answer=deadline>0&&now>=deadline?null:value;
 return {card:target,answer,correct:answer===target[field],expected:target[field]};
}
export function vocabularyRound(cards:KanjiCard[],card:KanjiCard,mode:string,index=0,random=Math.random){
 const field:'kanji'|'hiragana'|'meaning'=mode==='reading'?'hiragana':mode==='definition'?'meaning':'kanji';
 const promptField=field!=='kanji'?'kanji':mode==='meaning'||mode==='mixed'&&index%2?'meaning':'hiragana';
 const alternatives=[...new Set(cards.filter(c=>c[promptField]!==card[promptField]&&c[field]!==card[field]).map(c=>c[field]))];
 return {field,promptField,prompt:card[promptField],expected:card[field],options:shuffle([card[field],...shuffle(alternatives,random).slice(0,3)],random)};
}
export function practiceSeconds(deadline:number,now:number){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function lessonFlashcardSets(data:Data,lesson:Row,teacher=false):Row[]{
 const loaded=(data.flashcardDecks||[]).filter(d=>d.lessonId===lesson.id||!d.lessonId&&d.id===lesson.id);
 const saved:Row[]=Array.isArray(lesson.flashcardSets)?lesson.flashcardSets:[];
 const entries=[...new Map([...saved,...loaded.map(d=>({id:d.id,title:d.title,count:d.cards?.length||0,published:d.published===true}))].map(d=>[d.id,d])).values()];
 if(!entries.length&&lesson.hasFlashcards&&!Array.isArray(lesson.flashcardSets))entries.push({id:lesson.id,title:lesson.flashcardTitle||'Kanji flashcards · '+lesson.title,count:lesson.flashcardCount||0,published:true});
 return entries.filter(d=>teacher||d.published!==false);
}
export function flashcardMetadata(sets:Row[]){const published=sets.filter(s=>s.published!==false);return {hasFlashcards:published.length>0,flashcardCount:published.reduce((n,s)=>n+Number(s.count||0),0),flashcardSets:published.map(s=>({id:s.id,title:s.title,count:s.count,published:true}))};}
export function flashcardPlan(data:Data,lesson:Row,values:Row):{table:Table;row:Row}[]{
 const current=data.lessons.find(l=>l.id===lesson.id);
 if(!current)throw Error('This lesson was removed.');
 const id=values.id;if(!id)throw Error('Choose a flashcard set.');
 const existing=data.flashcardDecks?.find(d=>d.id===id);
 if(existing&&(existing.lessonId||existing.id)!==current.id)throw Error('This flashcard set belongs to another lesson.');
 const cards=validateCards(values.cards,values.published!==true);
 const seconds=Number(values.secondsPerCard||0);
 if(!Number.isInteger(seconds)||seconds<0||seconds>120)throw Error('Choose 0–120 seconds per question. Zero means no timer.');
 const title=String(values.title||current.title).trim();if(!title||title.length>160)throw Error('Enter a flashcard title up to 160 characters.');
 const cardType=values.cardType||existing?.cardType||'kanji';
 if(!['kanji','vocabulary'].includes(cardType))throw Error('Choose kanji or vocabulary flashcards.');
 const published=values.published===true,at=new Date().toISOString();
 const sets=[...lessonFlashcardSets(data,current,true).filter(d=>d.id!==id),{id,title,count:cards.length,published}];
 return [{table:'flashcardDecks',row:{...existing,id,lessonId:current.id,courseId:current.courseId,batchId:current.batchId||'',title,cardType,cards,secondsPerCard:seconds,published,updatedAt:at}},
  {table:'lessons',row:{...current,...flashcardMetadata(sets),flashcardUpdatedAt:at}}];
}
export function copyFlashcards(data:Data,original:Row,copy:Row):{table:Table;row:Row}[]{
 const sources=(data.flashcardDecks||[]).filter(d=>d.lessonId===original.id||!d.lessonId&&d.id===original.id);
 const advertised=lessonFlashcardSets(data,original);
 if(advertised.some(s=>!sources.some(d=>d.id===s.id)))throw Error('Saved flashcards could not be loaded. Refresh before copying this lesson.');
 Object.assign(copy,flashcardMetadata([]));
 return sources.map((source,index)=>({table:'flashcardDecks',row:{...structuredClone(source),id:source.id===original.id?copy.id:copy.id+'__deck_'+index,lessonId:copy.id,courseId:copy.courseId,batchId:copy.batchId||'',published:false,publicShare:false,copiedFrom:source.id}}));
}
export function remapSyllabusLinks(row:Row,lessons:Map<string,string>,quizzes:Map<string,string>){
 for(const field of ['quizIds','homeworkIds'])if(row[field])row[field]=row[field].map((id:string)=>quizzes.get(id)).filter(Boolean);
 if(row.quizIds?.length){row.quizId=row.quizIds[0];row.quizState='linked';}
 for(const field of ['syllabusNoteId','syllabusVideoId'])if(row[field])row[field]=lessons.get(row[field])||'';
 if(row.syllabusQuizId)row.syllabusQuizId=quizzes.get(row.syllabusQuizId)||'';
 if(row.syllabusQuizIds)row.syllabusQuizIds=row.syllabusQuizIds.map((id:string)=>quizzes.get(id)).filter(Boolean);
}
export function linkedSyllabusLesson(lesson:Row,field:string,lessons:Row[]){
 const id=lesson[field]||lesson.id;
 return lessons.find(l=>l.id===id&&l.courseId===lesson.courseId&&(!l.batchId||l.batchId===(lesson.batchId||'')));
}
