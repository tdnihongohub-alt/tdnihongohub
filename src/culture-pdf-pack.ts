import { cultureSyllabus } from './culture-syllabus';
import { cultureWeeks } from './culture-content';
import { cultureFestivalWeeks } from './culture-festivals';
import { lessonNote } from './lesson-note';
import { lessonContentPlan } from './lesson-content';
import { validate } from './domain';
import type { Data, Row, Table } from './domain';
import type { FormQuestion } from './assignment-scheduling';

// Teacher-reviewed glossary for the supplied A/L Culture PDFs. The PDFs contain
// outdated numbers and some image-only pages, so numerical claims are omitted.
type Term = [japanese:string, reading:string, sinhala:string, explanation:string];
const glossary:Record<number,Term[]>={
 1:[['日本','にほん','ජපානය','Japan'],['都道府県','とどうふけん','ප්‍රාන්ත','Prefectures'],['富士山','ふじさん','ෆුජි කන්ද','Mount Fuji'],['地震','じしん','භූමිකම්පාව','Earthquake'],['火山','かざん','ගිනි කන්ද','Volcano']],
 2:[['家族','かぞく','පවුල','Family'],['両親','りょうしん','දෙමාපියන්','Parents'],['兄弟','きょうだい','සහෝදර සහෝදරියන්','Siblings'],['祖父','そふ','සීයා','Grandfather'],['祖母','そぼ','ආච්චි','Grandmother']],
 3:[['挨拶','あいさつ','ආචාර කිරීම','Greeting'],['お辞儀','おじぎ','හිස නමා ආචාර කිරීම','Bowing'],['礼儀','れいぎ','ආචාරශීලීත්වය','Etiquette'],['敬語','けいご','ගෞරවාන්විත භාෂාව','Honorific language'],['贈り物','おくりもの','තෑග්ග','Gift']],
 4:[['結婚式','けっこんしき','විවාහ උත්සවය','Wedding'],['葬式','そうしき','අවමංගල්‍යය','Funeral'],['出産','しゅっさん','දරු උපත','Childbirth'],['七五三','しちごさん','ෂිචි-ගෝ-සන් ළමා උත්සවය','Childhood celebration'],['成人式','せいじんしき','වැඩිහිටි වයසට පිවිසීමේ උත්සවය','Coming-of-age ceremony']],
 5:[['春','はる','වසන්තය','Spring'],['夏','なつ','ගිම්හානය','Summer'],['秋','あき','සරත් ඍතුව','Autumn'],['冬','ふゆ','ශීත ඍතුව','Winter'],['桜','さくら','සකුරා මල්','Cherry blossoms']],
 6:[['和食','わしょく','ජපන් සාම්ප්‍රදායික ආහාර','Traditional Japanese cuisine'],['一汁三菜','いちじゅうさんさい','සුප් එකක් සහ ව්‍යංජන තුනක්','One soup and three dishes'],['箸','はし','ආහාර කූරු','Chopsticks'],['味噌汁','みそしる','මිසෝ සුප්','Miso soup'],['おにぎり','おにぎり','බත් බෝලය','Rice ball']],
 7:[['畳','たたみ','තතමි පැදුර','Tatami mat'],['玄関','げんかん','නිවසේ පිවිසුම','House entrance'],['電車','でんしゃ','දුම්රිය','Train'],['コンビニ','こんびに','පහසුකම් වෙළඳසැල','Convenience store'],['ごみの分別','ごみのぶんべつ','කසළ වර්ග කිරීම','Waste sorting']],
 8:[['歌舞伎','かぶき','කබුකි නාට්‍යය','Kabuki theatre'],['俳句','はいく','හයිකු කවිය','Haiku poem'],['書道','しょどう','අක්ෂර කලාව','Calligraphy'],['茶道','さどう','තේ චාරිත්‍රය','Tea ceremony'],['生け花','いけばな','මල් සැරසිලි කලාව','Flower arrangement']],
 9:[['学校','がっこう','පාසල','School'],['教育','きょういく','අධ්‍යාපනය','Education'],['会社','かいしゃ','සමාගම','Company'],['整理','せいり','වර්ග කර සකස් කිරීම','Sort: first of the 5S'],['再利用','さいりよう','නැවත භාවිතය','Reuse']],
 10:[['歴史','れきし','ඉතිහාසය','History'],['寺','てら','බෞද්ධ විහාරය','Buddhist temple'],['神社','じんじゃ','ෂින්තෝ දේවාලය','Shinto shrine'],['城','しろ','බලකොටුව','Castle'],['文化遺産','ぶんかいさん','සංස්කෘතික උරුමය','Cultural heritage']],
 11:[['着物','きもの','කිමෝනෝ ඇඳුම','Kimono'],['浴衣','ゆかた','යුකතා ඇඳුම','Light summer kimono'],['帯','おび','කිමෝනෝ පටිය','Obi sash'],['振袖','ふりそで','දිගු අත් ඇති කිමෝනෝව','Long-sleeved kimono'],['和服','わふく','ජපන් සාම්ප්‍රදායික ඇඳුම','Japanese-style clothing']],
 12:[['正月','しょうがつ','ජපන් අලුත් අවුරුද්ද','New Year'],['初詣','はつもうで','වසරේ පළමු දේවාල සංචාරය','First shrine or temple visit'],['鏡餅','かがみもち','අලුත් අවුරුදු මොචි සැරසිල්ල','Stacked rice cake display'],['おせち料理','おせちりょうり','අලුත් අවුරුදු විශේෂ ආහාර','New Year dishes'],['成人の日','せいじんのひ','වැඩිහිටි දිනය','Coming-of-Age Day']],
 13:[['節分','せつぶん','වසන්තයට පෙර සැමරුම','Setsubun'],['豆まき','まめまき','බෝංචි විසිරවීම','Bean throwing'],['鬼','おに','භූත රූපය','Ogre figure'],['雪まつり','ゆきまつり','හිම උත්සවය','Snow festival'],['梅','うめ','උමේ මල්','Plum blossom']],
 14:[['ひな祭り','ひなまつり','බෝනික්කන්ගේ උත්සවය','Doll Festival'],['ひな人形','ひなにんぎょう','උත්සව බෝනික්කන්','Festival dolls'],['春分の日','しゅんぶんのひ','වසන්ත සමදින දිනය','Spring equinox holiday'],['花見','はなみ','මල් නැරඹීම','Flower viewing'],['卒業式','そつぎょうしき','උපාධි හෝ පාසල් නිම කිරීමේ උත්සවය','Graduation ceremony']],
 15:[['入学式','にゅうがくしき','පාසලට ඇතුළත් වීමේ උත්සවය','School entrance ceremony'],['桜','さくら','සකුරා මල්','Cherry blossoms'],['花見','はなみ','මල් නැරඹීම','Flower viewing'],['昭和の日','しょうわのひ','ෂෝවා දිනය','Showa Day'],['春','はる','වසන්තය','Spring']],
 16:[['こどもの日','こどものひ','ළමා දිනය','Children’s Day'],['鯉のぼり','こいのぼり','කාප් මාළු කොඩිය','Carp streamer'],['柏餅','かしわもち','කශිවා කොළ මොචි','Oak-leaf rice cake'],['母の日','ははのひ','මව්වරුන්ගේ දිනය','Mother’s Day'],['端午の節句','たんごのせっく','ටන්ගෝ සෘතු උත්සවය','Tango festival']],
 17:[['梅雨','つゆ','වැසි සමය','Rainy season'],['紫陽花','あじさい','හයිඩ්‍රේන්ජියා මල්','Hydrangea'],['衣替え','ころもがえ','ඍතුවට අනුව ඇඳුම් මාරු කිරීම','Seasonal clothing change'],['夏越の祓','なごしのはらえ','මධ්‍ය වසරේ පවිත්‍ර කිරීමේ චාරිත්‍රය','Midyear purification rite'],['茅の輪','ちのわ','පන්වලින් සාදන ලද වළල්ල','Grass purification ring']],
 18:[['七夕','たなばた','තනබතා තරු උත්සවය','Star Festival'],['短冊','たんざく','පැතුම් ලියන කඩදාසි පටිය','Wish paper strip'],['笹','ささ','කුඩා බම්බු','Bamboo grass'],['祇園祭','ぎおんまつり','ගියොන් උත්සවය','Gion Festival'],['海の日','うみのひ','සාගර දිනය','Marine Day']],
 19:[['お盆','おぼん','මුතුන්මිත්තන් සිහි කරන උත්සවය','Obon observance'],['盆踊り','ぼんおどり','ඔබොන් නැටුම','Bon dance'],['花火大会','はなびたいかい','ගිනිකෙළි උත්සවය','Fireworks festival'],['夏祭り','なつまつり','ගිම්හාන උත්සවය','Summer festival'],['山の日','やまのひ','කඳු දිනය','Mountain Day']],
 20:[['敬老の日','けいろうのひ','වැඩිහිටියන්ට ගෞරව කිරීමේ දිනය','Respect for the Aged Day'],['月見','つきみ','සඳ නැරඹීම','Moon viewing'],['十五夜','じゅうごや','පූර්ණ සඳ රාත්‍රිය','Harvest moon evening'],['彼岸','ひがん','සමදින සමයේ සිහි කිරීම','Equinox observance'],['秋分の日','しゅうぶんのひ','සරත් සමදින දිනය','Autumn equinox holiday']],
 21:[['運動会','うんどうかい','ක්‍රීඩා උත්සවය','School sports day'],['紅葉','こうよう','සරත් කොළ පැහැ වෙනස්වීම','Autumn leaves'],['収穫','しゅうかく','අස්වැන්න නෙළීම','Harvest'],['秋祭り','あきまつり','සරත් උත්සවය','Autumn festival'],['ハロウィン','はろうぃん','හැලොවීන්','Halloween']],
 22:[['七五三','しちごさん','ෂිචි-ගෝ-සන් ළමා උත්සවය','Children’s celebration'],['紅葉狩り','もみじがり','සරත් කොළ නැරඹීම','Autumn leaf viewing'],['文化の日','ぶんかのひ','සංස්කෘතික දිනය','Culture Day'],['勤労感謝の日','きんろうかんしゃのひ','ශ්‍රමයට ස්තුති කරන දිනය','Labour Thanksgiving Day'],['酉の市','とりのいち','තෝරි වෙළෙඳ උත්සවය','Tori-no-Ichi fair']],
 23:[['大晦日','おおみそか','වසරේ අවසන් දිනය','New Year’s Eve'],['除夜の鐘','じょやのかね','වසර අවසාන පන්සල් ඝණ්ටා නාදය','Year-end temple bells'],['年越しそば','としこしそば','වසර අවසාන සෝබා','Year-crossing soba'],['冬至','とうじ','ශීත සූර්ය නිවර්තනය','Winter solstice'],['クリスマス','くりすます','නත්තල','Christmas']],
 24:[['文化','ぶんか','සංස්කෘතිය','Culture'],['伝統','でんとう','සම්ප්‍රදාය','Tradition'],['祭り','まつり','උත්සවය','Festival'],['季節','きせつ','ඍතුව','Season'],['復習','ふくしゅう','නැවත පුහුණුව','Revision']],
};

const sourceMap:Record<number,string[]>={
 1:['AL Culture.pdf pp. 6–9, 17–33, 134–143','C - Let\'s explore Japan.pdf pp. 1–8'],
 2:['AL Culture.pdf pp. 10–11','culture explain pdf.pdf pp. 9–12, 29–33'],
 3:['AL Culture.pdf pp. 12–16','culture explain pdf.pdf pp. 13–16, 29–33'],
 4:['AL - Culture 1.pdf pp. 13–16','culture explain pdf.pdf pp. 19–28'],
 5:['4 Seasons Note.pdf pp. 1–26','AL Culture.pdf pp. 34–59'],
 6:['AL Culture.pdf pp. 64–130','AL Japanese Culture Book.pdf (food dialogues)'],
 7:['C - ජපානයේ නිවාස......pdf','AL Culture.pdf p. 62','culture explain pdf.pdf pp. 34–42'],
 8:['AL - Culture 2.pdf (Ikebana)','AL - Culture 3.pdf (arts)','AL Culture.pdf pp. 192–194'],
 9:['AL Culture.pdf pp. 144–158, 200–204','AL - Culture 1.pdf'],
 10:['AL Culture.pdf pp. 205–217','C - 日本の美しさ.pdf'],
 11:['C - ජපානයේ_සාම්ප්‍රදායික_ඇදුම්_.pdf','AL Culture.pdf','C - 日本の美しさ.pdf'],
 12:['C - ජපානයේ උත්සව......pdf','AL - Culture 5.pdf pp. 1–8','C - 日本文化.pdf pp. 1–8','AL Culture.pdf pp. 167–180','culture explain pdf.pdf pp. 19–28'],
};
for(let n=13;n<=23;n++)sourceMap[n]=['C - ජපානයේ උත්සව......pdf','AL - Culture 5.pdf','C - 日本文化.pdf','AL Culture.pdf pp. 167–180','4 Seasons Note.pdf'];
sourceMap[24]=['AL - Culture 1.pdf','AL - Culture 4 Kaiwa and Essay.pdf','culture explain pdf.pdf pp. 43–79'];

const facts=[...cultureWeeks,...cultureFestivalWeeks];
export const culturePdfTopicCount=cultureSyllabus.length;
export const culturePdfQuestionCount=cultureSyllabus.reduce((sum,topic)=>sum+glossary[topic.number].length,0);
export function culturePdfQuestions(number:number):FormQuestion[]{
 const terms=glossary[number];if(!terms)throw Error('Unknown Culture topic.');
 return terms.map(([jp,reading,si,en],index)=>{
  const others=terms.filter((_,i)=>i!==index).map(term=>term[2]);
  const options=[si,...others.slice(0,3)];
  const rotation=index%4;for(let n=0;n<rotation;n++)options.push(options.shift()!);
  return {id:`CUL-PDF-T${number}-Q${index+1}`,label:`「${jp}」（${reading}） යන වචනයේ සිංහල තේරුම කුමක්ද?`,type:'choice',required:true,options,correctOption:options.indexOf(si),explanation:`${jp}（${reading}） = ${si}. ${en}.`};
 });
}
export function culturePdfNotes(number:number){
 const topic=cultureSyllabus[number-1];if(!topic)throw Error('Unknown Culture topic.');
 const related=facts.filter(w=>topic.legacyWeeks.includes(w.week));
 const sections=[
  {id:'scope',title:`Topic ${number} · ${topic.title}`,body:`${topic.japanese}\n\nStudy checklist:\n${topic.subtopics.map(s=>'• '+s).join('\n')}\n\nThis is a draft study guide. Festivals and customs can vary by year, region and family. Check the teacher’s lesson materials for examples.`},
  {id:'words',title:'Key words · ප්‍රධාන වචන',body:glossary[number].map(([jp,reading,si,en])=>`• ${jp}（${reading}） — ${si} — ${en}`).join('\n')},
  ...(related.length?[{id:'reference',title:'Further lesson points · වැඩිදුර කරුණු',body:related.flatMap(w=>w.facts.map(([term,meaning])=>`• ${term}: ${meaning}`)).join('\n')}]:[]),
 ];
 return sections;
}

export function culturePdfPlan(data:Data,batchId:string):{table:Table;row:Row}[]{
 const module=data.batches.find(b=>b.id===batchId);
 if(!module||module.cultureSyllabusEdition!=='2026-11-29')throw Error('Choose the Japanese Culture module.');
 const changes:{table:Table;row:Row}[]=[];
 const now=new Date().toISOString();
 for(const topic of cultureSyllabus){
  const suffix=`${batchId}-T${String(topic.number).padStart(2,'0')}`;
  const lessonId=`CUL-PDF-LES-${suffix}`,quizId=`CUL-PDF-QUIZ-${suffix}`;
  const sections=culturePdfNotes(topic.number);
  const note=lessonNote(lessonId,'','draft','',sections);
  if(!data.lessons.some(l=>l.id===lessonId)){
   const lesson:Row={id:lessonId,title:`${topic.icon} ${topic.title} · Study notes`,courseId:module.courseId,batchId,module:module.name,notes:'',recordingUrl:'',resourceUrl:'',published:false,visibility:'members',sectionType:'topic',weekNumber:topic.number,weekTitle:topic.title,cultureSyllabusTopic:topic.number,subtopics:topic.subtopics,sourceReferences:sourceMap[topic.number],createdAt:now};
   changes.push(...lessonContentPlan(data,lesson,undefined,note));
  }else if(!data.lessonNotes.some(n=>n.id===lessonId))changes.push({table:'lessonNotes',row:note});
  if(!data.assignments.some(a=>a.id===quizId)){
   const questions=culturePdfQuestions(topic.number);
   const quiz:Row={id:quizId,title:`${topic.icon} ${topic.title} · Sinhala vocabulary quiz`,courseId:module.courseId,batchId,audience:'batches',batchIds:[batchId],lessonId,instructions:'Choose the Sinhala meaning of each Japanese word. Read the Hiragana and review each explanation after submitting.',kind:'form',responseMode:'questions',autoGrade:true,formQuestions:questions,maxMark:questions.length,published:false,releaseAt:0,deadlineAt:0,dueDate:'',worksheetUrl:'',allowLate:true,sourceReferences:sourceMap[topic.number],sourceEdition:'A/L Culture PDF pack 2026-12',createdAt:now};
   changes.push({table:'assignments',row:validate('assignments',quiz) as Row});
  }
 }
 return changes;
}
