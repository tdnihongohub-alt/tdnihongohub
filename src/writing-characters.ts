import { n4KanjiMaterials } from './n4-materials';
import n4Records from './writing-n4.json';
import jlptRecords from './writing-jlpt.json';
import { alKanjiLessons,alKanjiExtraVocabulary } from './writing-al';

export type WritingSystem='hiragana'|'katakana'|'kanji';
export type KanaGroup='basic'|'voiced'|'combinations'|'small';
export type KanjiLevel='n5'|'n4'|'n3'|'n2'|'n1'|'al';
export type WritingCharacter={character:string;reading:string;meaning?:string;system:WritingSystem;level?:KanjiLevel;categories?:string[];kanaGroup?:KanaGroup;aliases?:string[]};
const basicRows=[
 ['あいうえお','a i u e o'],['かきくけこ','ka ki ku ke ko'],['さしすせそ','sa shi su se so'],
 ['たちつてと','ta chi tsu te to'],['なにぬねの','na ni nu ne no'],['はひふへほ','ha hi fu he ho'],
 ['まみむめも','ma mi mu me mo'],['やゆよ','ya yu yo'],['らりるれろ','ra ri ru re ro'],['わをん','wa wo n'],
];
const voicedRows=[['がぎぐげご','ga gi gu ge go'],['ざじずぜぞ','za ji zu ze zo'],['だぢづでど','da ji zu de do'],['ばびぶべぼ','ba bi bu be bo'],['ぱぴぷぺぽ','pa pi pu pe po'],['ゔ','vu']];
const combinations=[['きゃ きゅ きょ','kya kyu kyo'],['しゃ しゅ しょ','sha shu sho'],['ちゃ ちゅ ちょ','cha chu cho'],['にゃ にゅ にょ','nya nyu nyo'],['ひゃ ひゅ ひょ','hya hyu hyo'],['みゃ みゅ みょ','mya myu myo'],['りゃ りゅ りょ','rya ryu ryo'],['ぎゃ ぎゅ ぎょ','gya gyu gyo'],['じゃ じゅ じょ','ja ju jo'],['びゃ びゅ びょ','bya byu byo'],['ぴゃ ぴゅ ぴょ','pya pyu pyo']];
const aliases:Record<string,string[]>={'ぢ':['di'],'づ':['du'],'しゃ':['sya'],'しゅ':['syu'],'しょ':['syo'],'ちゃ':['chya','tya'],'ちゅ':['chyu','tyu'],'ちょ':['chyo','tyo'],'じゃ':['jya','zya'],'じゅ':['jyu','zyu'],'じょ':['jyo','zyo']};
const katakana=(text:string)=>Array.from(text,c=>String.fromCodePoint(c.codePointAt(0)!+0x60)).join('');
const kana=(system:'hiragana'|'katakana'):WritingCharacter[]=>{
 const make=(character:string,reading:string,kanaGroup:KanaGroup):WritingCharacter=>({character:system==='katakana'?katakana(character):character,system,reading,kanaGroup,aliases:aliases[character]});
 return [
  ...basicRows.flatMap(([letters,readings])=>Array.from(letters,(c,i)=>make(c,readings.split(' ')[i],'basic'))),
  ...voicedRows.flatMap(([letters,readings])=>Array.from(letters,(c,i)=>make(c,readings.split(' ')[i],'voiced'))),
  ...combinations.flatMap(([letters,readings])=>letters.split(' ').map((c,i)=>make(c,readings.split(' ')[i],'combinations'))),
  ...Array.from('ぁぃぅぇぉゃゅょっ',(c,i)=>make(c,['small a','small i','small u','small e','small o','small ya','small yu','small yo','small tsu'][i],'small')),
 ];
};
export const n5Categories=[
 {title:'Numbers',characters:'一 二 三 四 五 六 七 八 九 十 百 千 万'},
 {title:'Time & Calendar',characters:'日 月 火 水 木 金 土 年 時 分 半 今 先 前 後 毎 午 朝 晩 週'},
 {title:'People & Family',characters:'人 子 女 男 父 母 友 名 何 私 親 兄 弟 姉 妹 祖 父母 家族'},
 {title:'Places & Direction',characters:'上 下 中 東 西 南 北 外 前 後 右 左 山 川 島 村 町 道 橋 駅 公園 海 空'},
 {title:'Nature',characters:'風 花 草 石 空 海 島 山 川 雨 雪 田 木'},
 {title:'School & Work',characters:'学 校 先 生 会 社 店 休 仕 事 員 場 勤 習 復 予'},
 {title:'Basic Verbs',characters:'行 来 見 食 飲 聞 話 読 書 買 入 出 勉強 練習 通'},
];
// Teacher-selected study sets; these are not official JLPT character classifications.
const n5Vocabulary=`一|いち|එක
二|に|දෙක
三|さん|තුන
四|よん / し|හතර
五|ご|පහ
六|ろく|හය
七|なな / しち|හත
八|はち|අට
九|きゅう / く|නවය
十|じゅう|දහය
百|ひゃく|සියය
千|せん|දහස
万|まん|දසදහස
日|ひ / ニチ|දවස / හිරු
月|つき / ゲツ|සඳ / මාසය
火|ひ / カ|ගින්න
水|みず / スイ|වතුර
木|き / モク|ගස
金|かね / キン|මුදල් / රන්
土|つち / ド|පස
年|とし / ネン|අවුරුද්ද
時|とき / ジ|වේලාව
分|ふん / ぶん / わける|මිනිත්තුව / කොටස / බෙදනවා
半|はん|අඩක්
今|いま / コン|දැන්
先|さき / セン|පෙර / ඉදිරිය
前|まえ / ゼン|ඉදිරිපස / පෙර
後|あと / うしろ / ゴ|පසුව / පිටුපස
毎|まい|සෑම
午|ご|මධ්‍යාහ්නය
朝|あさ / チョウ|උදෑසන
晩|ばん|සවස / රාත්‍රිය
週|しゅう|සතිය
人|ひと / ジン / ニン|පුද්ගලයා
子|こ / シ|දරුවා
女|おんな / ジョ|කාන්තාව
男|おとこ / ダン|පිරිමියා
父|ちち / フ|පියා
母|はは / ボ|මව
友|とも / ユウ|මිතුරා
名|な / メイ|නම
何|なに / なん|කුමක්ද
私|わたし / シ|මම
親|おや / シン|දෙමාපියන්
兄|あに / ケイ|අයියා
弟|おとうと / テイ|මල්ලි
姉|あね / シ|අක්කා
妹|いもうと / マイ|නංගි
祖|そ|මුතුන්මිත්තන්
父母|ふぼ|දෙමාපියන්
家族|かぞく|පවුල
上|うえ / ジョウ|උඩ
下|した / カ|යට
中|なか / チュウ|ඇතුළත / මැද
東|ひがし / トウ|නැගෙනහිර
西|にし / セイ|බටහිර
南|みなみ / ナン|දකුණ
北|きた / ホク|උතුර
外|そと / ガイ|පිටත
右|みぎ / ウ|දකුණු පැත්ත
左|ひだり / サ|වම් පැත්ත
山|やま / サン|කන්ද
川|かわ / セン|ගඟ
島|しま / トウ|දූපත
村|むら / ソン|ගම
町|まち / チョウ|නගරය
道|みち / ドウ|මාර්ගය
橋|はし / キョウ|පාලම
駅|えき|දුම්රිය ස්ථානය
公園|こうえん|උද්‍යානය
海|うみ / カイ|මුහුද
空|そら / クウ|අහස / හිස්
風|かぜ / フウ|සුළඟ
花|はな / カ|මල
草|くさ / ソウ|තණකොළ
石|いし / セキ|ගල
雨|あめ / ウ|වැස්ස
雪|ゆき / セツ|හිම
田|た / デン|කුඹුර
学|まなぶ / ガク|ඉගෙන ගන්නවා
校|こう|පාසල
生|いきる / うまれる / セイ|ජීවත් වෙනවා / උපදිනවා
会|あう / カイ|හමුවෙනවා / රැස්වීම
社|しゃ|සමාගම / දේවාලය
店|みせ / テン|වෙළඳසැල
休|やすむ / キュウ|විවේක ගන්නවා
仕|つかえる / シ|සේවය කරනවා
事|こと / ジ|දෙය / කාරණය
員|いん|සාමාජිකයා
場|ば / ジョウ|ස්ථානය
勤|つとめる / キン|රැකියාව කරනවා
習|ならう / シュウ|ඉගෙන ගන්නවා
復|ふく|නැවත / ආපසු
予|よ|කල්තියා
行|いく / コウ|යනවා
来|くる / ライ|එනවා
見|みる / ケン|බලනවා
食|たべる / ショク|කනවා
飲|のむ / イン|බොනවා
聞|きく / ブン|අසනවා
話|はなす / ワ|කතා කරනවා
読|よむ / ドク|කියවනවා
書|かく / ショ|ලියනවා
買|かう / バイ|මිලදී ගන්නවා
入|はいる / いれる / ニュウ|ඇතුළු වෙනවා / ඇතුළු කරනවා
出|でる / だす / シュツ|පිටවෙනවා / පිටතට දමනවා
勉強|べんきょう|පාඩම් කිරීම
練習|れんしゅう|පුහුණුව
通|とおる / かよう / ツウ|පසුකර යනවා / නිතර යනවා`;
const n5Metadata=new Map(n5Vocabulary.split('\n').map(line=>{const [character,reading,meaning]=line.split('|');return [character,{reading,meaning}];}));
const n5Letters=[...new Set(n5Categories.flatMap(group=>group.characters.split(' ')))];
const existingCharacters:WritingCharacter[]=[
 ...kana('hiragana'),...kana('katakana'),
 ...n5Letters.map(character=>({character,...n5Metadata.get(character)!,system:'kanji' as const,level:'n5' as const,categories:n5Categories.filter(group=>group.characters.split(' ').includes(character)).map(group=>group.title)})),
 ...n4Records.map(row=>({character:row.character,reading:[row.on,row.kun].filter(value=>value!=='—').join(' / '),meaning:row.meaning,system:'kanji' as const,level:'n4' as const,categories:[n4KanjiMaterials.find(entry=>entry.character===row.character)?.month||'Teacher additions']})),
 ...jlptRecords.map(row=>({...row,system:'kanji' as const,level:row.level as KanjiLevel})),
];
const alMetadata=new Map(existingCharacters.filter(entry=>entry.level==='n4'||entry.level==='n5').map(entry=>[entry.character,{reading:entry.reading,meaning:entry.meaning}]));
for(const line of alKanjiExtraVocabulary.split('\n')){const [character,reading,meaning]=line.split('|');alMetadata.set(character,{reading,meaning});}
export const alLessonLabel=(lesson:typeof alKanjiLessons[number])=>`Lesson ${lesson.number} · ${lesson.title}`;
export const writingCharacters:WritingCharacter[]=[...existingCharacters,...[...new Set(alKanjiLessons.flatMap(lesson=>lesson.characters.split(' ')))].map(character=>({character,...alMetadata.get(character)!,system:'kanji' as const,level:'al' as const,categories:alKanjiLessons.filter(lesson=>lesson.characters.split(' ').includes(character)).map(alLessonLabel)}))];
export const kanaGroups=[{id:'basic',label:'Basic · あ か た'},{id:'voiced',label:'Voiced · が だ ぱ'},{id:'combinations',label:'Combinations · きゃ きゅ きょ'},{id:'small',label:'Small kana · ぁ ゃ っ'}] as const;
export const writingSystems=[{id:'hiragana',title:'Hiragana',jp:'ひらがな',description:'Basic sounds, voiced sounds and small-kana combinations.'},{id:'katakana',title:'Katakana',jp:'カタカナ',description:'Basic sounds, voiced sounds and small-kana combinations.'},{id:'kanji',title:'Kanji',jp:'漢字',description:'Choose N5 through N1, or A/L Kanji. Readings depend on the word. Advanced sets include English meanings.'}] as const;
