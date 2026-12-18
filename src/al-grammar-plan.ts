import type { Row } from './domain';

export const alGrammarEdition='al-theory-textbook-2026-12';
// The teacher's supplied sections and wording. References are retained even
// when a textbook section is revisited in several theory groups.
const textbook=`1-1|ましょう・てください・あいさつ
1-2|ⓝは ⓝです。
1-3|ⓝは ⓝが すきです。
1-4|ⓝは ～さいです。
2-1|これ・それ・あれ
2-2|ここ・そこ・あそこ・あちら・そちら・こちら
2-3|この・あの・その
2-4|います・あります
3-1|～じ です。
3-2|「ⓝじに・ごろ」ⓝを・へ Ⓥます。
3-3|じかん・ふん・ぶん・ぷん
3-4|ⓝから ⓝまで Ⓥです・ます
3-5|あまり→ない・Ⓥません・くない・ではありません
4-1|ⓝを/が「ⓝ＋じょすうし」Ⓥます。
4-2|い・くない・です・ではありません
4-3|ⓝがほしいです・ⓝは ⓝをほしがります・Ⓥたいです・Ⓥたがります
4-4|いくらですか
5-1|ⓝは ⓝです。
5-2|ⓝは Ⓥました/ませんでした・ⓝと「いっしょに」Ⓥます/ました。
5-3|かった・でした
5-4|ましょう・ませんか
6-1|てけい
6-2|てください・てくださいませんか・ⓝで Ⓥます
6-3|い「く」・な「に」Ⓥます
6-4|もう/まだ Ⓥ い・な ⓝ
6-5|Ⓥてもいいです。
7-1|たけい
7-2|Ⓥたことがあります・ⓝ「ばしょ」に Ⓥます。
7-3|Ⓥたり Ⓥたり します・ⓝを Ⓥます。
7-4|ぎもんし＋か＋Ⓥます・ぎもんし＋も＋Ⓥません
8-1|じしょけい
8-2|Ⓥこと
8-3|Ⓥています。
8-4|ⓝは/が～です/ます・だけ・S1 から S2
9-1|ないけい
9-2|ないでください
9-3|ⓝは ⓝが イ・ナです・ⓝが イ・ナ ⓝ
9-4|ⓝが できます・Ⓥことが できます。
10-1|くて・で
10-2|ⓝが ⓝて から、ⓝは/が Ⓥです。
10-3|Ⓥて Ⓥます・Ⓥないで Ⓥます。
10-4|ⓝに Ⓥます。
11-1|まえに・あとで
11-2|ⓝが Ⓥ ⓝ
11-3|ふつうけい・S とおもいます。
11-4|ⓝは/が イ・ナになります。
12-1|でしょう
12-2|のとき
12-3|ながら
12-4|てあります。
12-5|しかーません・ⓝで Ⓥます。
13-1|Sんです・た/ない ほうがいいです。
13-2|てはいけません
13-3|てみます・Ⓥかた
13-4|あげる・もらう
14-1|かのうけい
14-2|なければなりません・ⓝまでに Ⓥ
14-3|なくてもいいです。
14-4|てしまいます・Ⓥすぎます
15-1|たら
15-2|で・くて も S2
15-3|く・にします
15-4|のほうが・どちら・より・ほど
16-1|かどうか
16-2|という・といいます
16-3|Ⓠでも・ので
16-4|S と Ｖ
17-1|いこうけい
17-2|ために
17-3|かもしれません
17-4|のは・のが・のを
18-1|と conditional clause
18-2|そうです。
18-3|ておきます。
18-4|ことにします・なります。
19-1|そうです
19-2|うけみけい
19-3|くれます・もらいます
19-4|のに
20-1|ようになります・なくなります
20-2|みたい・ようです
20-3|やすい・にくい
20-4|てきました・いきます
keigo|けいごへん
causative|しえきけい
causative-passive|しえきうけみけい`;

export const alTextbookSections=textbook.split('\n').map((line,index)=>{const [reference,title]=line.split('|');return {reference,title,position:index+1};});
function group(number:number,title:string,lines:string){return {number,title,steps:lines.split('\n').map(line=>{const [reference,...text]=line.split('|');return {reference,text:text.join('|')};})};}
export const alTheoryGroups=[
 group(1,'Nouns & Copula (です・でした)',`1-2|ⓝは ⓝです。
5-1|ⓝは ⓝです。 (past: でした / negative: ではありません)
3-1|～じ です。 (Time)
4-4|いくらですか。`),
 group(2,'Demonstratives & Location (こ・そ・あ・ど)',`2-1|これ・それ・あれ (thing)
2-3|この・あの・その + noun
2-2|ここ・そこ・あそこ・こちら・そちら・あちら (place/direction)
7-4|疑問詞＋か＋Vます / 疑問詞＋も＋Vません (indefinite)`),
 group(3,'Existential Verbs (あります・います)',`2-4|います・あります (living vs. non-living)
12-4|てあります。 (result of intentional action)`),
 group(4,'い-Adjectives',`4-2|い・くない・です・ではありません
5-3|かった・でした (past)
10-1|くて (connecting)
15-3|く・にします (make something adj)
15-4|比較: のほうが・どちら・より・ほど`),
 group(5,'な-Adjectives & Noun + な/で',`9-3|ⓝは ⓝが イ・ナです / ⓝが イ・ナ ⓝ
10-1|で (connecting)
11-3|普通形＋とおもいます。
11-4|イ・ナになります。 (become)
15-3|にします (decide on)`),
 group(6,'Verb Conjugations (Base Forms)',`6-1|てけい
7-1|たけい
8-1|じしょけい
9-1|ないけい
14-1|かのうけい (potential)
17-1|いこうけい (volitional)
19-2|うけみけい (passive)
causative|しえきけい (causative)
causative-passive|しえきうけみけい (causative-passive)`),
 group(7,'Masu-form Grammar (Politeness & Basic Actions)',`3-2|「ⓝじに・ごろ」ⓝを・へ Ⓥます。
3-4|ⓝから ⓝまで Ⓥです・ます。
5-2|ⓝは Ⓥました/ませんでした。
5-2|ⓝと「いっしょに」Ⓥます/ました。
5-4|ましょう・ませんか (invitation/suggestion)
10-4|ⓝに Ⓥます。 (destination/recipient)`),
 group(8,'Te-form Grammar (Requests, Permission, Connection)',`6-2|てください・てくださいませんか
9-2|ないでください
6-5|Ⓥてもいいです。
13-2|てはいけません (prohibition)
10-3|Ⓥて Ⓥます / Ⓥないで Ⓥます (sequential/parallel actions)
6-4|もう/まだ Ⓥてい・な ⓝ
8-3|Ⓥています。 (continuous / habitual / result)
12-3|ながら (simultaneous)
13-3|てみます (try doing)
14-4|てしまいます (completion / regret)
18-3|ておきます。 (preparation)
20-4|てきました・いきます (spatial/temporal movement)`),
 group(9,'たい・ほしい (Desires)',`4-3|ⓝがほしいです (I want object) / ⓝは ⓝをほしがります (others want object)
4-3|Ⓥたいです (I want to do) / Ⓥたがります (others want to do)`),
 group(10,'Giving & Receiving (あげる・もらう・くれる)',`13-4|あげる・もらう
19-3|くれます・もらいます`),
 group(11,'Time Clauses (Before, After, When)',`3-3|じかん・ふん・ぶん・ぷん (minutes)
11-1|まえに・あとで
12-2|のとき
14-2|ⓝまでに Ⓥ (by a deadline)`),
 group(12,'Conditionals & If/When',`15-1|たら
17-2|ために (purpose — in order to)
18-1|と conditional clause (natural consequence)
16-4|S と Ｖ (quotation)
15-2|で・くて も S2 (even if)`),
 group(13,'Permission, Obligation, Unnecessity',`14-2|なければなりません (must do)
14-3|なくてもいいです。 (don't have to)
13-1|た/ない ほうがいいです。 (better to do / not do)
12-5|しかーません (only / nothing but)`),
 group(14,'Hearsay, Appearance, Manner (そうです)',`18-2|そうです。 (hearsay — I heard)
19-1|そうです (appearance — looks like)
20-2|みたい・ようです (resemblance / analogy)
17-3|かもしれません (possibility — might)
12-1|でしょう (probability — probably)`),
 group(15,'Potential, Difficulty, Excess',`9-4|ⓝが できます / Ⓥことが できます。 (ability)
20-3|やすい・にくい (easy/hard to do)
14-4|Ⓥすぎます (too much)`),
 group(16,'Transitive (他動詞) vs. Intransitive (自動詞)',`8-2|Ⓥこと (nominalizer — neutral)
17-4|のは・のが・のを (nominalizer with emphasis)
transitive|Tadoushi / Jidoushi (e.g., 開ける/開く, つける/つく) — implied throughout てあります (12-4), etc.`),
 group(17,'Giving Explanations / Judgments',`13-1|Sんです (explanation)
11-3|普通形＋とおもいます。
16-1|かどうか (whether or not)
16-3|Ⓠでも・ので (reason/cause)
19-4|のに (reverse purpose / even though)`),
 group(18,'Naming, Speaking, Quoting',`16-2|という・といいます (named/called)
18-4|ことにします・なります。 (decide / end up)`),
 group(19,'Changes over Time / Processes',`20-1|ようになります・なくなります (become able / stop being able)`),
 group(20,'Other / Miscellaneous Verb Phrases',`7-2|Ⓥたことがあります (experience)
7-2|ⓝ「ばしょ」に Ⓥます。 (movement to place)
7-3|Ⓥたり Ⓥたり します (incomplete list of actions)
7-3|ⓝを Ⓥます。 (object marker)
13-3|Ⓥかた (way of doing)
17-2|ために (benefit/purpose)
18-4|ことにします・なります。`),
];
let step=0;
export const alTheorySteps=alTheoryGroups.flatMap(group=>group.steps.map(entry=>({...entry,group:group.number,groupTitle:group.title,position:++step})));
export function isAlGrammarModule(module:Row|undefined){return !!module&&module.active!==false&&!module.deleted&&module.courseId==='al'&&/theory|理論|text[\s-]*book/iu.test(module.name||'');}
export function alGrammarSyllabusRows(module:Row):Row[]{
 const sections=[...alTextbookSections,{reference:'transitive',title:'他動詞・自動詞（開ける／開く・つける／つく）',position:alTextbookSections.length+1}];
 return sections.map(section=>{
  const steps=alTheorySteps.filter(step=>step.reference===section.reference),groups=[...new Map(steps.map(step=>[step.group,step.groupTitle])).entries()];
  const textbookLabel=/^\d+-\d+$/.test(section.reference)?section.reference:'Extra '+(section.position-alTextbookSections.filter(section=>/^\d+-\d+$/.test(section.reference)).length)+' · '+section.title;
  return {id:'AL-GRAMMAR_'+module.id+'_'+section.reference,courseId:module.courseId,batchId:module.id,title:section.title,module:'A/L grammar syllabus',inSyllabus:true,published:true,visibility:'members',notes:'',recordingUrl:'',resourceUrl:'',sectionType:'topic',weekNumber:section.position,weekTitle:section.reference+' · '+section.title,syllabusOrder:steps[0]?.position??10000+section.position,syllabusReading:'',syllabusMeaning:'',syllabusMeaningEnglish:steps.map(step=>step.text).join('\n'),alGrammarEdition,alTextbookReference:section.reference,alTextbookPosition:section.position,syllabusCells:{'custom-textbook':textbookLabel,'custom-class':groups.map(([number,title])=>String(number).padStart(2,'0')+'. '+title).join(' / '),'custom-order':steps.map(step=>String(step.position).padStart(3,'0')).join(' / ')}};
 });
}
export function withAlGrammarSyllabus(lessons:Row[],module:Row|undefined){
 if(!isAlGrammarModule(module))return lessons;
 return [...lessons,...alGrammarSyllabusRows(module!).filter(topic=>!lessons.some(row=>row.id===topic.id||row.inSyllabus&&row.alGrammarEdition===alGrammarEdition&&row.alTextbookReference===topic.alTextbookReference))];
}
