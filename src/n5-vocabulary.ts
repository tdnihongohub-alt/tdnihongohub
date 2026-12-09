import type { ActivityVocabularyLesson,ActivityWord } from './activity-vocabulary';

type Entry={word:string;reading:string;meaning:string;english?:string};
const parse=(source:string):Entry[]=>source.trim().split('\n').map(line=>{const [word,reading,meaning,english]=line.trim().split('|');return {word,reading,meaning,english};});
const unique=(entries:Entry[])=>entries.filter((entry,index)=>entries.findIndex(other=>other.word===entry.word&&other.reading===entry.reading)===index);
const lesson=(id:string,number:number,title:string,japanese:string,icon:string,source:string):ActivityVocabularyLesson=>({id,number,title,japanese,icon,words:unique(parse(source)).map((entry,index):ActivityWord=>({id:`${id}-${index+1}`,kanji:entry.word,hiragana:entry.reading,meaning:entry.meaning,english:entry.english||''}))});

/** Additional words from the teacher's N5 adjective list. Existing adjective card IDs stay stable. */
export const additionalIAdjectives=parse(`
低い|ひくい|පහත් / අඩු|low
いい|いい|හොඳ|good
短い|みじかい|කෙටි|short
狭い|せまい|පටු / ඉඩකඩ අඩු|narrow
つまらない|つまらない|නීරස|boring
暖かい|あたたかい|කාලගුණය මඳ උණුසුම්|warm weather
涼しい|すずしい|සිසිල්|cool
遅い|おそい|ප්‍රමාද / සෙමින්|late; slow
弱い|よわい|දුර්වල|weak
うるさい|うるさい|ඝෝෂාකාරී|noisy
うまい|うまい|රසවත් / දක්ෂ|tasty; skillful
まずい|まずい|රස නැති|bad tasting
甘い|あまい|පැණි රස|sweet
辛い|からい|සැර|spicy
しょっぱい|しょっぱい|ලුණු රස|salty
酸っぱい|すっぱい|ඇඹුල්|sour
苦い|にがい|තිත්ත|bitter
遠い|とおい|දුර|far
軽い|かるい|සැහැල්ලු|light
深い|ふかい|ගැඹුරු|deep
浅い|あさい|නොගැඹුරු|shallow
厚い|あつい|ඝන|thick
薄い|うすい|තුනී|thin
丸い|まるい|වටකුරු|round
四角い|しかくい|හතරැස්|square
固い|かたい|තද|hard
柔らかい|やわらかい|මෘදු|soft
美しい|うつくしい|ලස්සන|beautiful
汚い|きたない|අපිරිසිදු|dirty
細い|ほそい|සිහින්|thin
厳しい|きびしい|දැඩි|strict
優しい|やさしい|කරුණාවන්ත / මෘදු|kind
悲しい|かなしい|දුක්බර|sad
怖い|こわい|බියජනක|scary
嬉しい|うれしい|සතුටු|glad
恥ずかしい|はずかしい|ලැජ්ජා සහගත|embarrassing
危ない|あぶない|අනතුරුදායක|dangerous
ひどい|ひどい|ඉතා නරක / දරුණු|terrible
素晴らしい|すばらしい|විශිෂ්ට|wonderful
熱い|あつい|ස්පර්ශයට උණුසුම්|hot to touch
冷たい|つめたい|ස්පර්ශයට සීතල|cold to touch
眠い|ねむい|නිදිමත|sleepy
黄色い|きいろい|කහ පැහැති|yellow
茶色い|ちゃいろい|දුඹුරු පැහැති|brown
`);

export const additionalNaAdjectives=parse(`
綺麗な|きれいな|ලස්සන / පිරිසිදු|beautiful; clean
立派な|りっぱな|විශිෂ්ට|splendid
静かな|しずかな|නිශ්ශබ්ද|quiet
賑やかな|にぎやかな|සජීවී / ජනාකීර්ණ|lively
簡単な|かんたんな|පහසු|easy
複雑な|ふくざつな|සංකීර්ණ|complex
自由な|じゆうな|නිදහස්|free
危険な|きけんな|අනතුරුදායක|dangerous
同じ|おなじ|සමාන / එකම|same
必要な|ひつような|අවශ්‍ය|necessary
不思議な|ふしぎな|අමුතු / විස්මිත|mysterious
幸せな|しあわせな|සතුටු|happy
残念な|ざんねんな|කනගාටුදායක|unfortunate
真面目な|まじめな|බැරෑරුම් / උනන්දු|serious
適当な|てきとうな|සුදුසු|appropriate
平和な|へいわな|සාමකාමී|peaceful
安心な|あんしんな|බියක් නැති|reassuring
楽な|らくな|පහසු / සුවපහසු|comfortable
同様な|どうような|සමාන ආකාරයේ|similar
貧乏な|びんぼうな|දුප්පත්|poor
裕福な|ゆうふくな|ධනවත්|wealthy
有力な|ゆうりょくな|බලවත්|influential
健康な|けんこうな|සෞඛ්‍ය සම්පන්න|healthy
真剣な|しんけんな|බැරෑරුම්|earnest
豊かな|ゆたかな|සරු / පිරිපුන්|abundant
丁寧な|ていねいな|ආචාරශීලී / සැලකිලිමත්|polite
単純な|たんじゅんな|සරල|simple
無理な|むりな|කළ නොහැකි|impossible
有能な|ゆうのうな|දක්ෂ|capable
無駄な|むだな|නිෂ්ඵල|wasteful
確かな|たしかな|නිසැක|certain
適切な|てきせつな|සුදුසු|appropriate
便利な|べんりな|පහසුකම් ඇති|convenient
無名な|むめいな|නමක් නොදන්නා|unknown
不自由な|ふじゆうな|නිදහස අඩු / අපහසු|restricted
平気な|へいきな|කිසි ප්‍රශ්නයක් නැති|unconcerned
暇な|ひまな|විවේකී|free; not busy
明らかな|あきらかな|පැහැදිලි|clear
病気の|びょうきの|රෝගී|sick
緑色の|みどりいろの|කොළ පැහැති|green
`);

/** N5 verbs, grouped by conjugation for practice. Nouns from the supplied list use する. */
export const n5VerbVocabulary=[
 lesson('n5-verbs-godan-a',29,'N5 verbs · Group 1 (あ–な)','五段動詞 · あ〜な','🗣️',`
開く|あく|විවෘත වෙනවා|open
洗う|あらう|සෝදනවා|wash
ある|ある|තිබෙනවා|exist
歩く|あるく|ඇවිදිනවා|walk
遊ぶ|あそぶ|සෙල්ලම් කරනවා|play
会う|あう|හමුවෙනවා|meet
違う|ちがう|වෙනස් වෙනවා|differ
出す|だす|පිටතට ගන්නවා / යවනවා|take out
吹く|ふく|සුළඟ හමනවා / පිඹිනවා|blow
降る|ふる|වැසි / හිම වැටෙනවා|fall
入る|はいる|ඇතුළු වෙනවා|enter
始まる|はじまる|ආරම්භ වෙනවා|begin
履く|はく|සපත්තු / කලිසම් අඳිනවා|put on
話す|はなす|කතා කරනවා|speak
貼る|はる|අලවනවා|stick
走る|はしる|දුවනවා|run
働く|はたらく|වැඩ කරනවා|work
引く|ひく|අදිනවා|pull
弾く|ひく|වාදනය කරනවා|play instrument
行く|いく|යනවා|go
要る|いる|අවශ්‍ය වෙනවා|need
言う|いう|කියනවා|say
帰る|かえる|ආපසු යනවා|return
返す|かえす|ආපසු දෙනවා|return something
掛かる|かかる|කාලය / මුදල් වැය වෙනවා|take time
書く|かく|ලියනවා|write
貸す|かす|ණයට දෙනවා|lend
買う|かう|මිලදී ගන්නවා|buy
消す|けす|මකනවා / නිවනවා|erase
聞く|きく|අහනවා|listen; ask
切る|きる|කපනවා|cut
困る|こまる|අමාරුවට පත් වෙනවා|be troubled
曇る|くもる|වලාකුළු සහිත වෙනවා|become cloudy
曲がる|まがる|හැරෙනවා|turn
待つ|まつ|බලා සිටිනවා|wait
磨く|みがく|මදිනවා / ඔප දමනවා|polish
持つ|もつ|අතේ තබා ගන්නවා|hold
鳴く|なく|සතෙකු හඬනවා|animal cry
無くす|なくす|අස්ථානගත කරනවා|lose
並ぶ|ならぶ|පේළියට සිටිනවා|line up
習う|ならう|ඉගෙන ගන්නවා|learn
登る|のぼる|නගිනවා|climb
飲む|のむ|බොනවා|drink
乗る|のる|වාහනයකට නගිනවා|ride
脱ぐ|ぬぐ|ඇඳුම් ගලවනවා|take off clothes
`),
 lesson('n5-verbs-godan-b',30,'N5 verbs · Group 1 (お–よ)','五段動詞 · お〜よ','🚶',`
置く|おく|තබනවා|put
押す|おす|තල්ලු කරනවා|push
終わる|おわる|අවසන් වෙනවා|end
泳ぐ|およぐ|පිහිනනවා|swim
咲く|さく|මල් පිපෙනවා|bloom
差す|さす|කුඩය ඉහළට අල්ලනවා|hold umbrella
閉まる|しまる|වැසෙනවා|close
死ぬ|しぬ|මිය යනවා|die
知る|しる|දැන ගන්නවා|know
住む|すむ|පදිංචි වෙනවා|live
吸う|すう|උරා ගන්නවා / දුම් බොනවා|inhale
座る|すわる|වාඩි වෙනවා|sit
頼む|たのむ|ඉල්ලා සිටිනවා|request
立つ|たつ|නැගිට සිටිනවා|stand
飛ぶ|とぶ|පියාසර කරනවා|fly
止まる|とまる|නවතිනවා|stop
取る|とる|ගන්නවා|take
撮る|とる|ඡායාරූප ගන්නවා|take photo
使う|つかう|භාවිත කරනවා|use
着く|つく|ළඟා වෙනවා|arrive
作る|つくる|හදනවා|make
売る|うる|විකුණනවා|sell
歌う|うたう|ගායනා කරනවා|sing
分かる|わかる|තේරුම් ගන්නවා|understand
渡る|わたる|හරහා යනවා|cross
渡す|わたす|භාර දෙනවා|hand over
やる|やる|කරනවා|do
休む|やすむ|විවේක ගන්නවා|rest
呼ぶ|よぶ|කැඳවනවා|call
読む|よむ|කියවනවා|read
思う|おもう|සිතනවා|think
笑う|わらう|සිනාසෙනවා|laugh
歌う|うたう|ගායනා කරනවා|sing
通う|かよう|නිතර යනවා|commute
疑う|うたがう|සැක කරනවා|doubt
誘う|さそう|ආරාධනා කරනවා|invite
迷う|まよう|අතරමං වෙනවා|get lost
縫う|ぬう|මහනවා|sew
酔っ払う|よっぱらう|මත්වෙනවා|get drunk
巻く|まく|ඔතනවා|wind
焼く|やく|පුළුස්සනවා|bake; grill
叩く|たたく|තට්ටු කරනවා|tap
泣く|なく|අඬනවා|cry
開く|ひらく|විවෘත කරනවා|open
叱る|しかる|බනිනවා|scold
測る|はかる|මනිනවා|measure
通る|とおる|පසුකර යනවා|pass through
触る|さわる|ස්පර්ශ කරනවා|touch
割る|わる|බිඳිනවා|break
塗る|ぬる|තීන්ත ආලේප කරනවා|paint
踊る|おどる|නටනවා|dance
なる|なる|බවට පත් වෙනවා|become
騒ぐ|さわぐ|ඝෝෂා කරනවා|make noise
急ぐ|いそぐ|ඉක්මන් කරනවා|hurry
冷やす|ひやす|සිසිල් කරනවා|cool
探す|さがす|සොයනවා|search
引っ越す|ひっこす|නිවස මාරු කරනවා|move house
回す|まわす|කරකවනවා|turn
沸かす|わかす|උණු කරනවා|boil
編む|あむ|ගොතනවා|knit
好む|このむ|කැමති වෙනවා|prefer
つかむ|つかむ|අල්ලා ගන්නවා|grasp
悩む|なやむ|කනස්සල්ලට පත්වෙනවා|worry
生む|うむ|බිහි කරනවා|give birth
混む|こむ|ජනාකීර්ණ වෙනවා|be crowded
噛む|かむ|හපනවා|chew
勝つ|かつ|ජය ගන්නවා|win
結ぶ|むすぶ|ගැට ගසනවා|tie
喜ぶ|よろこぶ|සතුටු වෙනවා|rejoice
運ぶ|はこぶ|රැගෙන යනවා|carry
`),
 lesson('n5-verbs-ichidan',31,'N5 verbs · Group 2','一段動詞','🌿',`
浴びる|あびる|ස්නානය කරනවා|shower
上げる|あげる|ඉහළට ඔසවනවා / දෙනවා|raise
開ける|あける|විවෘත කරනවා|open
出かける|でかける|පිටතට යනවා|go out
出る|でる|පිටවෙනවා|exit
晴れる|はれる|කාලගුණය පැහැදිලි වෙනවා|clear up
入れる|いれる|ඇතුළට දමනවා|put in
居る|いる|සිටිනවා|exist animate
掛ける|かける|එල්ලනවා / දුරකථන ඇමතුමක් ගන්නවා|hang; call
借りる|かりる|ණයට ගන්නවා|borrow
消える|きえる|අතුරුදහන් වෙනවා|disappear
着る|きる|ඇඳුම් අඳිනවා|wear
答える|こたえる|පිළිතුරු දෙනවා|answer
見る|みる|බලනවා|see
見せる|みせる|පෙන්වනවා|show
並べる|ならべる|පේළියට තබනවා|arrange
寝る|ねる|නිදා ගන්නවා|sleep
覚える|おぼえる|මතක තබා ගන්නවා|remember
起きる|おきる|අවදි වෙනවා|wake
降りる|おりる|වාහනයෙන් බැස යනවා|get off
教える|おしえる|උගන්වනවා|teach
閉める|しめる|වසා දමනවා|close
締める|しめる|තද කරනවා / බැඳනවා|tighten
食べる|たべる|කනවා|eat
煮る|にる|තම්බනවා|boil
疲れる|つかれる|වෙහෙසට පත්වෙනවා|be tired
つける|つける|ක්‍රියාත්මක කරනවා|turn on
付ける|つける|අමුණනවා|attach
勤める|つとめる|රැකියාව කරනවා|work for
生まれる|うまれる|උපදිනවා|be born
忘れる|わすれる|අමතක වෙනවා|forget
褒める|ほめる|ප්‍රශංසා කරනවා|praise
集める|あつめる|එකතු කරනවා|collect
考える|かんがえる|කල්පනා කරනවා|consider
`),
 lesson('n5-verbs-irregular',32,'N5 verbs · Group 3','不規則動詞・する動詞','✨',`
する|する|කරනවා|do
来る|くる|එනවා|come
勉強する|べんきょうする|පාඩම් කරනවා|study
電話する|でんわする|දුරකථන ඇමතුමක් ගන්නවා|call
結婚する|けっこんする|විවාහ වෙනවා|marry
コピーする|こぴーする|පිටපත් කරනවා|copy
練習する|れんしゅうする|පුහුණු කරනවා|practice
旅行する|りょこうする|සංචාරය කරනවා|travel
料理する|りょうりする|ආහාර පිසිනවා|cook
散歩する|さんぽする|ඇවිදින්න යනවා|stroll
洗濯する|せんたくする|රෙදි සෝදනවා|laundry
仕事する|しごとする|වැඩ කරනවා|work
質問する|しつもんする|ප්‍රශ්නයක් අසනවා|ask
掃除する|そうじする|පිරිසිදු කරනවා|clean
テストする|てすとする|පරීක්ෂා කරනවා|test
授業する|じゅぎょうする|පාඩමක් පවත්වනවා|teach class
`),
];

export {unique};
