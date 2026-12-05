import type { FormQuestion } from './assignment-scheduling';
import type { Row } from './domain';
import { adjectiveWords,contrastWords,lessonFourWords,suruWords } from './al-kanji-vocabulary';
import type { KanjiWord,KanjiContrast } from './al-kanji-vocabulary';

export const alKanjiEdition='2026-12-05';
export const alKanjiTopics=[
 {id:'suru',title:'する動詞・する ක්‍රියාපද',words:suruWords},
 {id:'adjectives',title:'い形容詞・な形容詞・විශේෂණ පද',words:adjectiveWords},
 {id:'contrasts',title:'反対言葉・対になる言葉・විරුද්ධ හා සසඳන වචන',pairs:contrastWords},
 {id:'lesson4',title:'第４課・දිශා, පිහිටීම් හා සංයුක්ත වචන',words:lessonFourWords},
];
export type ALKanjiQuiz={id:string;topicId:string;title:string;questions:FormQuestion[];targetWords:string[];reviewWords:string[]};
function shuffled<T>(items:T[],seed:number){const list=items.slice();let state=seed>>>0;for(let i=list.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[list[i],list[j]]=[list[j],list[i]];}return list;}
function choice(id:string,label:string,correct:string,pool:string[],slot:number,seed:number,explanation:string):FormQuestion{
 const distractors=shuffled([...new Set(pool)].filter(x=>x!==correct),seed).slice(0,3);
 if(distractors.length!==3)throw Error('Each question requires three distinct distractors.');
 distractors.splice(slot,0,correct);
 return {id,label,type:'choice',required:true,options:distractors,correctOption:slot,explanation};
}
function wordQuestions(word:KanjiWord,bank:KanjiWord[],id:string,index:number,slots:number[]):FormQuestion[]{
 const detail=`${word.word}（${word.reading}）— ${word.meaning}。`;
 const readingStem=word.word==='方'?'「方」（දිශාව යන අර්ථයෙන්）の読み方を選んでください。':`「${word.word}」හි නිවැරදි හිරගන කියවීම තෝරන්න。`;
 const meanings=bank.filter(w=>w.word!==word.word&&w.meaning!==word.meaning&&(!word.family||w.family!==word.family)).map(w=>w.word);
 return [
  choice(id+'-R',readingStem,word.reading,bank.map(w=>w.reading),slots[index],index*173+17,detail),
  // The reading cue disambiguates homophones and overlapping Sinhala translations.
  choice(id+'-W',`「${word.reading}」— ${word.meaning}。මෙයට ගැළපෙන ජපන් වචනය තෝරන්න。`,word.word,meanings,slots[index+10],index*317+31,detail),
 ];
}
function pairQuestion(pair:KanjiContrast,bank:KanjiContrast[],id:string,slot:number,seed:number){
 const instruction=pair.contrast?'මෙම සසඳන යුගලය සම්පූර්ණ කරන්න':'විරුද්ධ වචනය තෝරන්න';
 const hint=pair.meaning.split(' ↔ ')[1];
 const explanation=`${pair.left} ↔ ${pair.right} — ${pair.meaning}。${pair.contrast?'මෙය සසඳන යුගලයකි; සෑම යුගලයක්ම ශබ්දකෝෂ විරුද්ධ පද නොවේ。':''}`;
 return choice(id,`${instruction}：「${pair.left}」↔ ＿＿＿（${hint}）`,pair.right,bank.filter(p=>p.left!==pair.left&&p.right!==pair.left).map(p=>p.right),slot,seed,explanation);
}
export const alKanjiQuizzes:ALKanjiQuiz[]=alKanjiTopics.flatMap((topic,topicIndex)=>{
 const bank=topic.words||topic.pairs!;
 const size=topic.words?10:20,count=Math.ceil(bank.length/size);
 return Array.from({length:count},(_,part)=>{
  const own=bank.slice(part*size,(part+1)*size),review=bank.slice(0,size-own.length),items=[...own,...review];
  const id=`ALK-20261205-${topic.id}-${String(part+1).padStart(2,'0')}`;
  const slots=shuffled(Array.from({length:20},(_,i)=>i%4),topicIndex*137+part*37+19);
  const questions=topic.words?Array.from({length:2},(_,mode)=>items.map((w,i)=>wordQuestions(w as KanjiWord,topic.words!,`${id}-${String(i+1).padStart(2,'0')}`,i,slots)[mode])).flat():items.map((p,i)=>pairQuestion(p as KanjiContrast,topic.pairs!,`${id}-${String(i+1).padStart(2,'0')}`,slots[i],topicIndex*371+part*57+i));
  const key=(item:KanjiWord|KanjiContrast)=>'word' in item?item.word:item.left;
  return {id,topicId:topic.id,title:`${topic.title}・පරීක්ෂණය ${part+1}`,questions,targetWords:own.map(key),reviewWords:review.map(key)};
 });
});

export function alKanjiQuizRecord(quiz:ALKanjiQuiz,courseId:string,batchId:string,now=new Date().toISOString()):Row{
 return {id:quiz.id,title:quiz.title,courseId,batchId,batchIds:[batchId],audience:'batches',lessonId:`ALK-20261205-topic-${quiz.topicId}`,kind:'form',responseMode:'questions',instructions:`ප්‍රශ්න 20යි · කාලය විනාඩි 20යි · ලකුණු 20යි。නිවැරදි පිළිතුර තෝරා සියලු ප්‍රශ්න අවසානයේ භාර දෙන්න。ලකුණු, නිවැරදි පිළිතුරු හා පැහැදිලි කිරීම් භාර දීමෙන් පසු පෙන්වයි。${quiz.reviewWords.length?'මෙම පරීක්ෂණයට පෙර ඉගෙනගත් වචන කිහිපයක පුනරීක්ෂණ ප්‍රශ්න ද ඇතුළත් වේ。':''}`,description:'ප්‍රශ්න 20 · විනාඩි 20 · ස්වයංක්‍රීය ලකුණු',worksheetUrl:'',maxMark:20,autoGrade:true,timeLimitMinutes:20,allowRedo:true,allowLate:true,releaseAt:0,deadlineAt:0,dueDate:'',published:true,publicShare:false,formQuestions:quiz.questions,sourceQuizId:quiz.id,sourceEdition:alKanjiEdition,createdAt:now,publishedAt:now,contentUpdatedAt:now};
}

export function alKanjiLessonRecords(courseId:string,batchId:string,now=new Date().toISOString()):Row[]{
 // No forced week number: the existing module's numbered weeks/categories stay intact.
 return alKanjiTopics.map(topic=>({id:`ALK-20261205-topic-${topic.id}`,title:topic.title,weekTitle:topic.title,sectionType:'topic',courseId,batchId,audience:'batches',batchIds:[batchId],module:'漢字・追加練習',notes:'',recordingUrl:'',resourceUrl:'',tutes:[],published:true,publicShare:false,visibility:'members',sourceEdition:alKanjiEdition,createdAt:now,publishedAt:now,contentUpdatedAt:now}));
}
