import type { Row } from './domain';
// User-supplied outlines. Levels follow their teaching lists, not an official
// exhaustive JLPT specification. Stable IDs distinguish repeated spellings.
const n4=`間|aida|while; during; between
間に|aida ni|during a period, something happens
あまり～ない|amari ~ nai|not very; not much
後で|ato de|after; later
ば|ba|if A, then B
場合は|baai wa|in the case that
ばかり|bakari|only; nothing but
だけで|dake de|just by doing
出す|dasu|begin to; burst into; out
でございます|de gozaimasu|to be, very polite
でも|demo|or something; how about
ではないか|dewa nai ka|isn't it?; right?
が必要|ga hitsuyou|need; necessary
がする|ga suru|smell; hear; taste
がり|gari|a person with a tendency or sensitivity
がる / がっている|garu / gatteiru|show signs of feeling; appear to feel
ございます|gozaimasu|to exist, very polite form of ある
始める|hajimeru|start to; begin to
はずだ|hazu da|should be; expected to be
はずがない|hazu ga nai|cannot be; impossible
必要がある|hitsuyou ga aru|need to; necessary to
意向形|ikou kei|volitional form; let's do
いらっしゃる|irassharu|be; come; go, honorific
いたします|itashimasu|do, humble and polite
じゃないか|janai ka|isn't it?; confirmation; invitation
かどうか|ka dou ka|whether or not
かしら|ka shira|I wonder
かい|kai|yes/no question ending
かもしれない|kamo shirenai|might; perhaps
かな|kana|I wonder; should I?
から作る|kara tsukuru|made from
きっと|kitto|surely; most likely
頃|koro / goro|around; about; when
こと|koto|turn a verb phrase into a noun
ことがある|koto ga aru|there are times when
ことができる|koto ga dekiru|can; able to
ことになる|koto ni naru|it has been decided; it turns out
ことにする|koto ni suru|decide to
くする|ku suru|make something a certain way
急に|kyuu ni|suddenly; abruptly
までに|made ni|by; time limit
まま|mama|as it is; without changing
または|matawa|or; a choice between alternatives
みたいだ|mitai da|like; resembling
みたいな|mitai na|like; similar to, modifying a noun
みたいに|mitai ni|like; similarly to, modifying an action
も|mo|as many as; as much as
な|na|don't, prohibition
など|nado|such as; things like
ながら|nagara|while doing; simultaneously
なかなか～ない|nakanaka ~ nai|not easily; struggling to
なければいけない|nakereba ikenai|must; have to
なければならない|nakereba naranai|must; have to
なら|nara|if; in the case that
なさい|nasai|do this, command
なさる|nasaru|do, honorific
に気がつく|ni ki ga tsuku|notice; realize
に見える|ni mieru|look; seem; appear
にする|ni suru|make something a certain way
にくい|nikui|difficult to do
の中で|no naka de|in; among
のに|noni (contrast)|although; even though
のに|noni (purpose)|for doing; in order to
のは～だ|nowa ~ da|what A is, is B; the reason is B
お～ください|o ~ kudasai|please do, respectful
お～になる|o ~ ni naru|do, honorific
おきに|oki ni|at intervals; every
終わる|owaru|finish doing
られる|rareru|potential form; can do
らしい|rashii|apparently; I heard
さ|sa|adjective nominalizer; -ness
さっき|sakki|just now; a little while ago
させられる|saserareru|be made to do; causative-passive
させる|saseru|make or let somebody do
させてください|sasete kudasai|please let me do
さすが|sasuga|as expected
し|shi|and; what is more; listing reasons
そんなに|sonna ni|so much; that much
それでも|sore demo|even so; and yet
それに|sore ni|besides; in addition
そうだ|sou da (hearsay)|I heard that; it is said
そうだ|sou da (appearance)|looks like; appears
そうに / そうな|sou ni / sou na|seems; looks like
たばかり|ta bakari|just finished; recently did
たところ|ta tokoro|just finished doing
他動詞・自動詞|tadoushi & jidoushi|transitive and intransitive verbs
たがる|tagaru|a third person wants to do
たら|tara|if; after; when
たらどう|tara dou|why don't you?; advice
たらいいですか|tara ii desu ka|what should I do?
て / で|te / de|connecting; so; because
てあげる|te ageru|do a favor for someone
てほしい|te hoshii|want someone to do
ていく|te iku|do and go; continue from now on
ていた|te ita|was doing; past state
ていただけませんか|te itadakemasen ka|could you please?
てくれる|te kureru|someone does a favor for me/us
てくる|te kuru|do and return; change toward now
てみる|te miru|try doing
てもらう|te morau|get someone to do a favor
ておく|te oku|do in advance
てしまう / ちゃう|te shimau / chau|finish completely; do regrettably or accidentally
てすみません|te sumimasen|sorry for doing
てやる|te yaru|do for someone, very casual
てよかった|te yokatta|glad that
ているところ|teiru tokoro|in the process of doing
ても|temo|even if; even though
と|to|whenever A happens, B happens
と言ってもいい|to ittemo ii|you could say
という|to iu|called; named; that
ということ|to iu koto|turn a statement into a noun phrase
と言われている|to iwarete iru|it is said that
と聞いた|to kiita|I heard that
と思う|to omou|think that
とか～とか|toka ~ toka|such as; among other things
ところ|tokoro|about to do
続ける|tsuzukeru|continue doing
って|tte|called; named; quotation, casual
受身形|ukemi kei|passive form; passive voice
は～が…は|wa ~ ga ... wa|A, but B; comparison
やすい|yasui|easy to; likely to
やっと|yatto|at last; finally; barely
より|yori|than; rather than
予定だ|yotei da|plan to; intend to
ようだ|you da|appears; seems; looks as if
ように / ような|you ni / you na|like; as; similar to
ようになる|you ni naru|come to; reach a point where
ようにする|you ni suru|try to; make sure to
ようと思う|you to omou|thinking of doing; planning to
ぜひ|zehi|by all means; definitely
全然～ない|zenzen ~ nai|not at all
づらい|zurai|difficult to do`;
const n5=`ちゃいけない・じゃいけない|cha ikenai / ja ikenai|must not do, spoken
だ / です|da / desu|to be
だけ|dake|only; just
だろう|darou|probably; I think; right?
で|de|at; by; with; means or place of an action
でも|demo|but; however
でしょう|deshou|probably; I think; right?
どんな|donna|what kind of
どうして|doushite|why; how
どうやって|douyatte|how; by what means
が|ga|subject marker; but
があります|ga arimasu|there is, non-living things
がほしい|ga hoshii|want something
がいます|ga imasu|there is, living things
ほうがいい|hou ga ii|should; had better
い形容詞|i-adjectives|i-adjectives
一番|ichiban|the most; the best
一緒に|issho ni|together
いつも|itsumo|always; usually
じゃない・ではない|janai / dewa nai|not be
か|ka|question particle
か～か|ka ~ ka|or
から|kara|because; from
方|kata|how to do; way of doing
けど|kedo|but; although
けれども|keredo mo|but; although
まだ|mada|still; not yet
まだ～ていません|mada ~ te imasen|have not yet
まで|made|until; as far as
前に|mae ni|before; in front of
ませんか|masen ka|would you?; invitation
ましょう|mashou|let's
ましょうか|mashouka|shall I?; offer help
も|mo|too; also
もう|mou|already; anymore; again
な形容詞|na-adjectives|na-adjectives
なあ|naa|admiration; reflection, sentence ending
ないで|naide|without doing
ないでください|naide kudasai|please don't
ないといけない|naito ikenai|must; have to
なくてもいい|naku temo ii|don't have to
なくちゃ|nakucha|must; need to, casual
なくてはいけない|nakute wa ikenai|must; need to
なくてはならない|nakute wa naranai|must; need to
なる|naru|become
んです|ndesu|explanation; emphasis
ね|ne|isn't it?; right?
に|ni|destination; time; place of existence
に行く|ni iku|go to do
にする|ni suru|decide on
に / へ|ni / e|toward; destination
の|no|possession; noun connection
のです|no desu|explanation; emphasis
のが下手|no ga heta|bad at doing
のが上手|no ga jouzu|good at doing
のが好き|no ga suki|like doing
の中で[A]が一番|no naka de A ga ichiban|among these, A is the most
ので|node|because; since
お / ご|o / go|polite or honorific prefix
を|o / wo|object marker
をください|o kudasai|please give me
しかし|shikashi|but; however
それから|sore kara|and then; after that
そして|soshite|and; and then
すぎる|sugiru|too much
たことがある|ta koto ga aru|have done before
たい|tai|want to do
たり～たり|tari ~ tari|do such things as A and B
てある|te aru|resulting state of an intentional action
ている|te iru|ongoing action; current state
てから|te kara|after doing
てください|te kudasai|please do
てはいけない|te wa ikenai|must not
てもいいです|temo ii desu|may; permission to do
と|to|and; with; quotation
とき|toki|when
とても|totemo|very
つもり|tsumori|intend to; plan to
は|wa|topic marker
は～より…です|wa ~ yori ... desu|A is more than B
はどうですか|wa dou desu ka|how about?; how is?
や|ya|and; non-exhaustive list
よ|yo|emphasis; informing the listener
より～ほうが|yori ~ hou ga|B is more than A`;
const readings:Record<string,string>={'間':'あいだ','間に':'あいだに','後で':'あとで','場合は':'ばあいは','出す':'だす','が必要':'がひつよう','始める':'はじめる','必要がある':'ひつようがある','意向形':'いこうけい','から作る':'からつくる','頃':'ころ / ごろ','急に':'きゅうに','に気がつく':'にきがつく','に見える':'にみえる','の中で':'のなかで','終わる':'おわる','他動詞・自動詞':'たどうし・じどうし','と言ってもいい':'といってもいい','と言われている':'といわれている','と聞いた':'ときいた','と思う':'とおもう','続ける':'つづける','受身形':'うけみけい','予定だ':'よていだ','ようと思う':'ようとおもう','全然～ない':'ぜんぜん～ない','い形容詞':'いけいようし','な形容詞':'なけいようし','一番':'いちばん','一緒に':'いっしょに','方':'かた','前に':'まえに','に行く':'にいく','のが下手':'のがへた','のが上手':'のがじょうず','のが好き':'のがすき','の中で[A]が一番':'のなかで[A]がいちばん'};
export const jlptGrammar=(['N4','N5'] as const).flatMap(level=>(level==='N4'?n4:n5).split('\n').map((line,index)=>{const [pattern,romaji,meaning]=line.split('|');return {id:`JLPT-${level}-GRAMMAR-${String(index+1).padStart(3,'0')}`,level,number:index+1,pattern,reading:readings[pattern]||pattern,romaji,meaning};}));
export function grammarSyllabusRows(level:string):Row[]{return jlptGrammar.filter(point=>point.level===level).map(point=>({id:point.id,title:point.pattern,courseId:'squad-'+level.toLowerCase(),batchId:'',module:level+' Grammar syllabus',inSyllabus:true,syllabusOrder:point.number,weekNumber:point.number,sectionType:'topic',weekTitle:point.pattern,syllabusReading:point.reading,syllabusRomaji:point.romaji,syllabusMeaningEnglish:point.meaning,notes:'',resourceUrl:'',recordingUrl:'',published:true,visibility:'members',sourceGrammarList:'user-2026-12-13',sourceGrammarNumber:point.number}));}
export const grammarPlanLines=(level:string)=>jlptGrammar.filter(point=>point.level===level).map(point=>point.pattern+' · '+point.romaji+' — '+point.meaning);
export function withGrammarSyllabus(lessons:Row[],courseId:string){
 const level=courseId==='squad-n4'?'N4':courseId==='squad-n5'?'N5':'';
 if(!level)return lessons;
 const normalize=(value:string)=>value.replace(/[\s～~・]/g,'');
 return [...lessons,...grammarSyllabusRows(level).filter(topic=>!lessons.some(row=>row.id===topic.id||row.inSyllabus&&normalize(row.title)===normalize(topic.title)&&row.syllabusRomaji===topic.syllabusRomaji))];
}
