import { addDays,validate } from './domain';
import type { Row } from './domain';
import type { StudyPlan } from './study-plan';
import { studyDayNumber } from './study-plan';
import { writingCharacters } from './writing-characters';
import type { FormQuestion } from './assignment-scheduling';

// Original practice questions. These are small topic checks, not official JLPT papers.
type GrammarItem=[prompt:string,answer:string,wrong1:string,wrong2:string,wrong3:string,explanation:string];
const n5:GrammarItem[]=[
 ['わたし（　）学生です。','は','を','で','へ','は marks the topic.'],
 ['パン（　）食べます。','を','に','が','と','を marks what you eat.'],
 ['学校（　）行きます。','へ','を','が','で','へ marks the direction of travel.'],
 ['図書館（　）勉強します。','で','へ','を','と','で marks where an action happens.'],
 ['七時（　）起きます。','に','を','が','へ','に marks a specific time.'],
 ['机の上に本が（　）。','あります','います','します','行きます','あります is used for the existence of things.'],
 ['教室に先生が（　）。','います','あります','食べます','読みます','います is used for people and animals.'],
 ['これは（　）本です。','わたしの','わたしを','わたしに','わたしで','の connects a person with something they own.'],
 ['きのう、映画を（　）。','見ました','見ます','見ません','見ましょう','きのう calls for the past tense here.'],
 ['いっしょにお茶を（　）。','飲みませんか','飲みませんでした','飲みました','飲んでいます','ませんか can be an invitation.'],
 ['この部屋はあまり（　）。','広くないです','広いです','広いでした','広くです','あまり is used with a negative expression here.'],
 ['きのうはとても（　）。','寒かったです','寒いです','寒いでした','寒くです','The past form of an い adjective uses かった.'],
 ['ここで写真を（　）ください。','撮って','撮る','撮ります','撮った','Use the て form before ください.'],
 ['コーヒーを（　）飲みますか。','よく','とても','たくさんな','大きくて','よく can ask about frequency.'],
 ['日本語（　）英語を勉強します。','と','に','で','へ','と joins nouns in a list.'],
 ['日曜日に何（　）しませんでした。','も','を','に','と','何もしませんでした means did not do anything.'],
 ['この店は九時（　）五時までです。','から','だけ','より','でも','から marks the start; まで marks the end.'],
 ['りんごを三つ（　）。','ください','あります','います','見ます','ください is used to request something.'],
 ['ここは図書館です。静かに（　）ください。','して','する','します','した','静かにしてください means please be quiet.'],
 ['あしたは学校に（　）。日曜日です。','行きません','行きました','行きませんでした','行った','The negative non-past fits tomorrow here.'],
];
const n4:GrammarItem[]=[
 ['日本に行ったことが（　）。','あります','います','なります','します','たことがあります describes past experience.'],
 ['雨が降ったら、家に（　）。','います','いるでした','いてでした','いたでした','The main clause can use non-past after たら.'],
 ['薬を飲まなければ（　）。','なりません','ありません','いません','できません','なければなりません expresses obligation.'],
 ['ここでたばこを吸っては（　）。','いけません','ありません','なります','みます','てはいけません expresses prohibition.'],
 ['この漢字を読むことが（　）。','できます','あります','います','おきます','ことができます describes ability.'],
 ['窓が（　）います。','開いて','開けて','開きて','開くて','開いています describes the state of being open.'],
 ['先生はもう（　）か。','お帰りになりました','帰るになりました','帰りでした','帰りていました','お帰りになりました is an honorific form.'],
 ['あしたまでに宿題を（　）つもりです。','終える','終えて','終えたの','終えます','Use dictionary form before つもり.'],
 ['食べながらテレビを（　）。','見ます','見るです','見てです','見たです','ながら expresses two actions at the same time.'],
 ['日本語が上手に（　）。','なりました','しました','ありました','いました','上手になる means to become skilled.'],
 ['試験の前に、もう一度（　）おきます。','復習して','復習する','復習した','復習しない','ておきます describes preparing in advance.'],
 ['電車にかさを忘れて（　）。','しまいました','おきました','みました','あげました','てしまいました can express regret.'],
 ['母がわたしに本を買って（　）。','くれました','もらいました','ありました','なりました','くれる describes someone doing something for the speaker.'],
 ['もっと早く寝た（　）がいいです。','ほう','こと','もの','ため','たほうがいい is advice.'],
 ['この問題はわたし（　）難しいです。','には','をは','ではを','へに','には marks whose perspective is being described.'],
 ['雨が降り（　）です。かさを持って行きます。','そう','ような','ためな','こと','降りそうです means it looks likely to rain.'],
 ['わたしは先生に作文を（　）。','ほめられました','ほめました','ほめさせました','ほめていました','ほめられました is the passive: was praised.'],
 ['忘れない（　）、メモしてください。','ように','ための','ことに','ものに','ないように expresses avoiding an unwanted result.'],
 ['忙しく（　）、毎日練習します。','ても','たらの','ながらの','のでの','くても expresses even if an adjective applies.'],
 ['友達が来る（　）、部屋を片付けます。','前に','後で','ながら','ばかり','Dictionary form + 前に means before doing something.'],
];
function choice(id:string,label:string,answer:string,wrong:string[],explanation:string,index:number,audioText?:string):FormQuestion{
 const options=[answer,...wrong];const shift=index%options.length;
 for(let i=0;i<shift;i++)options.push(options.shift()!);
 return{id,label,type:'choice',required:true,options,correctOption:options.indexOf(answer),explanation,...(audioText?{audioText}:{})};
}
export function studyExamParts(plan:StudyPlan,variant:0|1,date:string):Row[]{
 const prefix='MOCK-'+plan.id+'-'+date+'-'+(variant+1),grammar=(plan.level==='N4'?n4:n5).slice(variant*10,variant*10+10);
 const kanji=writingCharacters.filter(row=>row.level===plan.level.toLowerCase()&&Array.from(row.character).length===1).slice(variant*10,variant*10+10);
 const allKanji=writingCharacters.filter(row=>row.level===plan.level.toLowerCase()&&Array.from(row.character).length===1);
 const reading=variant===0?'日曜日に、田中さんは友達と図書館へ行きました。午前中は日本語を勉強しました。昼ご飯は近くの店で食べました。午後三時に家へ帰りました。':'山田さんは毎朝六時半に起きます。七時に朝ご飯を食べて、八時に家を出ます。駅まで歩いて、電車で会社へ行きます。';
 const audio=variant===0?'あしたの日本語のクラスは、午前九時からです。教科書とノートを持って来てください。':'日曜日に友達と公園に行きます。午前十時に駅の前で会いましょう。';
 const parts:{key:string;title:string;questions:FormQuestion[];passage?:string}[]=[
  {key:'listening',title:'Listening',questions:[choice(prefix+'-L','音声を聞いてください。何時ですか。',variant===0?'午前九時':'午前十時',['午後二時','午後五時',variant===0?'午前十時':'午前九時'],variant===0?'The class begins at 9 a.m.':'They will meet at 10 a.m.',variant,audio)]},
  {key:'reading',title:'Comprehension',passage:reading,questions:[choice(prefix+'-R',variant===0?'田中さんは何時に家へ帰りましたか。':'山田さんは何時に家を出ますか。',variant===0?'午後三時':'午前八時',variant===0?['午前九時','午後六時','午前十一時']:['午前六時半','午前七時','午後三時'],variant===0?'The last sentence says 午後三時に家へ帰りました。':'The passage says 八時に家を出ます。',variant)]},
  {key:'grammar',title:'Grammar',questions:grammar.map(([label,answer,...rest],index)=>choice(prefix+'-G'+index,label,answer,rest.slice(0,3),rest[3],index+variant))},
  {key:'kanji',title:'Kanji',questions:kanji.map((word,index)=>choice(prefix+'-K'+index,'「'+word.character+'」の読み方はどれですか。',word.reading,allKanji.filter(other=>other.reading!==word.reading).map(other=>other.reading).filter((value,index,array)=>array.indexOf(value)===index).slice(0,3),word.character+' — '+word.reading+' — '+word.meaning,index+variant))},
 ];
 return parts.map(part=>validate('assignments',{
  id:prefix+'-'+part.key,title:plan.title+' · Practice '+(variant+1)+' · '+part.title,courseId:plan.courseId,batchId:plan.batchId,batchIds:[plan.batchId],audience:'batches',lessonId:'',
  kind:'form',responseMode:'questions',instructions:'Original learning practice. Complete this section and check your explanations. This is not an official JLPT paper.',
  formQuestions:part.questions,autoGrade:true,maxMark:part.questions.length,published:false,releaseAt:Date.parse(date+'T08:00:00+05:30'),deadlineAt:Date.parse(date+'T23:59:00+05:30'),dueDate:date,worksheetUrl:'',allowLate:true,allowRedo:true,passage:part.passage||'',studyPlanId:plan.id,studyExam:variant+1,studySection:part.key,createdAt:new Date().toISOString(),
 }) as Row);
}
export function firstStudyPracticeDate(plan:StudyPlan){
 let date=plan.startDate;
 while(studyDayNumber(date)!==plan.practiceDay)date=addDays(date,1);
 return date;
}
