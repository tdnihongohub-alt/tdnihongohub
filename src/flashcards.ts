import type { Data,Row,Table } from './domain';
export type KanjiCard={id:string;kanji:string;hiragana:string;meaning:string};
export const numberCards:KanjiCard[]=[['一','いち','එක'],['二','に','දෙක'],['三','さん','තුන'],['四','よん','හතර'],['五','ご','පහ'],['六','ろく','හය'],['七','なな','හත'],['八','はち','අට'],['九','きゅう','නවය'],['十','じゅう','දහය']].map(([kanji,hiragana,meaning],i)=>({id:'number-'+i,kanji,hiragana,meaning}));
export function validateCards(cards:KanjiCard[],draft=false){
 if(!Array.isArray(cards)||!draft&&!cards.length||cards.length>100)throw Error('Add between 1 and 100 flashcards.');
 const ids=new Set<string>();
 return cards.map(c=>{
  if(!c.id||ids.has(c.id))throw Error('Each flashcard needs a unique ID.');ids.add(c.id);
  const card={id:c.id,kanji:String(c.kanji||'').trim(),hiragana:String(c.hiragana||'').trim(),meaning:String(c.meaning||'').trim()};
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
export function practiceAnswer(target:KanjiCard,value:string|null,deadline:number,now:number){
 const answer=deadline>0&&now>=deadline?null:value;
 return {card:target,answer,correct:answer===target.kanji};
}
export function practiceSeconds(deadline:number,now:number){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function flashcardPlan(data:Data,lesson:Row,values:Row):{table:Table;row:Row}[]{
 const current=data.lessons.find(l=>l.id===lesson.id);
 if(!current)throw Error('This lesson was removed.');
 const cards=validateCards(values.cards,values.published!==true);
 const seconds=Number(values.secondsPerCard||0);
 if(!Number.isInteger(seconds)||seconds<0||seconds>120)throw Error('Choose 0–120 seconds per question. Zero means no timer.');
 const title=String(values.title||current.title).trim();if(!title||title.length>160)throw Error('Enter a flashcard title up to 160 characters.');
 const published=values.published===true;
 const at=new Date().toISOString();
 return [{table:'flashcardDecks',row:{id:current.id,lessonId:current.id,courseId:current.courseId,batchId:current.batchId||'',title,cards,secondsPerCard:seconds,published,updatedAt:at}},
  {table:'lessons',row:{...current,hasFlashcards:published,flashcardCount:published?cards.length:0,flashcardUpdatedAt:at}}];
}
export function copyFlashcards(data:Data,original:Row,copy:Row):{table:Table;row:Row}[]{
 const source=data.flashcardDecks?.find(d=>d.id===original.id);
 if(!source){if(original.hasFlashcards)throw Error('Saved flashcards could not be loaded. Refresh before copying this lesson.');return [];}
 copy.hasFlashcards=false;copy.flashcardCount=0;
 return [{table:'flashcardDecks',row:{...structuredClone(source),id:copy.id,lessonId:copy.id,courseId:copy.courseId,batchId:copy.batchId||'',published:false,copiedFrom:source.id}}];
}
export function remapSyllabusLinks(row:Row,lessons:Map<string,string>,quizzes:Map<string,string>){
 for(const field of ['syllabusNoteId','syllabusVideoId'])if(row[field])row[field]=lessons.get(row[field])||'';
 if(row.syllabusQuizId)row.syllabusQuizId=quizzes.get(row.syllabusQuizId)||'';
}
export function linkedSyllabusLesson(lesson:Row,field:string,lessons:Row[]){
 const id=lesson[field]||lesson.id;
 return lessons.find(l=>l.id===id&&l.courseId===lesson.courseId&&(!l.batchId||l.batchId===(lesson.batchId||'')));
}
