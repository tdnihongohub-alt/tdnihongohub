import { alBookVocabulary,alVocabularyLessonTitles } from './al-book-vocabulary';
import { alKanjiLessons } from './writing-al';
/** All 26 book lessons, retaining stable IDs for the original activity cards. */
export type ActivityWord={id:string;kanji:string;hiragana:string;meaning:string;english:string;meaningLanguage?:string};
export type ActivityVocabularyLesson={id:string;number:number;title:string;japanese:string;icon:string;words:ActivityWord[];level?:'n4'|'n5'|'al';kind?:'core'|'kanji-examples'};
function lesson(number:number,title:string,japanese:string,icon:string,text:string):ActivityVocabularyLesson{
 const id='activity-'+number;
 return {id,number,title,japanese,icon,words:text.trim().split('\n').map((line,index)=>{
  const [kanji,hiragana,meaning,english]=line.trim().split('|');
  return {id:id+'-'+(index+1),kanji,hiragana,meaning,english};
 })};
}
const originalActivityVocabulary:ActivityVocabularyLesson[]=[
 lesson(1,'Numbers & counting','数字・数え方','🔢',`
一|いち|එක|one
二|に|දෙක|two
三|さん|තුන|three
四|よん|හතර|four
五|ご|පහ|five
六|ろく|හය|six
七|なな|හත|seven
八|はち|අට|eight
九|きゅう|නවය|nine
十|じゅう|දහය|ten
百|ひゃく|සියය|hundred
千|せん|දහස|thousand
万|まん|දස දහස|ten thousand
円|えん|යෙන්; වෘත්තය|yen; circle
才|さい|වයස ගණන් කරන ඒකකය; දක්ෂතාව|age counter; talent
一人|ひとり|එක් අයෙක්|one person
二人|ふたり|දෙදෙනෙක්|two people
三人|さんにん|තිදෙනෙක්|three people
四人|よにん|හතර දෙනෙක්|four people
一日（日付）|ついたち|මාසයේ පළමුවැනිදා|first day of the month
二日|ふつか|මාසයේ දෙවැනිදා; දින දෙකක්|second day; two days
三日|みっか|මාසයේ තුන්වැනිදා; දින තුනක්|third day; three days
五日|いつか|මාසයේ පස්වැනිදා; දින පහක්|fifth day; five days
六日|むいか|මාසයේ හයවැනිදා; දින හයක්|sixth day; six days
七日|なのか|මාසයේ හත්වැනිදා; දින හතක්|seventh day; seven days
八日|ようか|මාසයේ අටවැනිදා; දින අටක්|eighth day; eight days
九日|ここのか|මාසයේ නවවැනිදා; දින නවයක්|ninth day; nine days
十日|とおか|මාසයේ දහවැනිදා; දින දහයක්|tenth day; ten days
二月|にがつ|පෙබරවාරි|February
四月|しがつ|අප්‍රේල්|April
九月|くがつ|සැප්තැම්බර්|September
二歳|にさい|වයස අවුරුදු දෙකයි|two years old
三年|さんねん|වසර තුනක්|three years
五年|ごねん|වසර පහක්|five years
四十|よんじゅう|හතළිහ|forty
三百|さんびゃく|තුන්සියය|three hundred
六百|ろっぴゃく|හයසියය|six hundred
八百|はっぴゃく|අටසියය|eight hundred
三千|さんぜん|තුන්දහස|three thousand
八千|はっせん|අටදහස|eight thousand
六万|ろくまん|හැටදහස|sixty thousand
八万|はちまん|අසූදහස|eighty thousand
百万|ひゃくまん|දස ලක්ෂය|one million
千万|せんまん|කෝටිය|ten million
千円|せんえん|යෙන් දහසක්|one thousand yen
一万円札|いちまんえんさつ|යෙන් දසදහසේ නෝට්ටුව|ten-thousand-yen note
五円玉|ごえんだま|යෙන් පහේ කාසිය|five-yen coin
第五課|だいごか|පස්වැනි පාඩම|lesson five
六階|ろっかい|හයවැනි මහල|sixth floor
六回|ろっかい|හය වරක්|six times
七時|しちじ|හතේ වේලාව|seven o'clock
七分|ななふん|මිනිත්තු හතක්|seven minutes
九時|くじ|නවයේ වේලාව|nine o'clock
十分（時間）|じゅっぷん|මිනිත්තු දහයක්|ten minutes
十分（程度）|じゅうぶん|ප්‍රමාණවත්|enough
七夕|たなばた|තනබත උත්සවය|Tanabata star festival
八百屋|やおや|එළවළු හා පලතුරු වෙළඳසැල|greengrocer
千葉県|ちばけん|චිබා ප්‍රාන්තය|Chiba Prefecture
万年筆|まんねんひつ|ෆවුන්ටන් පෑන|fountain pen
円高|えんだか|යෙන් අගය ඉහළ යාම|rise in yen value
円形|えんけい|වෘත්තාකාර හැඩය|circular shape
才能|さいのう|දක්ෂතාව; කුසලතාව|talent; ability
天才|てんさい|අති දක්ෂ පුද්ගලයා|genius
`),
 lesson(2,'People & relationships','人・友だち','🤝',`
両手|りょうて|අත් දෙකම|both hands
両足|りょうあし|පාද දෙකම|both feet
両側|りょうがわ|දෙපැත්තම|both sides
両国|りょうこく|රටවල් දෙකම|both countries
親|おや|මව්පියන්; මව හෝ පියා|parent
両親|りょうしん|මව සහ පියා|parents
親子|おやこ|මව්පියෙකු සහ දරුවා|parent and child
親切|しんせつ|කරුණාවන්තකම|kindness
親指|おやゆび|මහපට ඇඟිල්ල|thumb
友達|ともだち|මිතුරා|friend
親友|しんゆう|සමීප මිතුරා|close friend
友情|ゆうじょう|මිත්‍රත්වය|friendship
人|ひと|මිනිසා; පුද්ගලයා|person
人々|ひとびと|මිනිසුන්|people
人形|にんぎょう|බෝනික්කා|doll
スリランカ人|すりらんかじん|ශ්‍රී ලාංකිකයා|Sri Lankan person
男|おとこ|පිරිමියා|man
男の子|おとこのこ|පිරිමි ළමයා|boy
男性|だんせい|පිරිමියා; පුරුෂ පාර්ශ්වය|male
長男|ちょうなん|වැඩිමහල් පුතා|eldest son
次男|じなん|දෙවැනි පුතා|second son
女|おんな|කාන්තාව|woman
女の子|おんなのこ|ගැහැනු ළමයා|girl
女性|じょせい|කාන්තාව; ස්ත්‍රී පාර්ශ්වය|female
女神|めがみ|දේවතාවිය|goddess
性格|せいかく|පෞරුෂය; ස්වභාවය|personality
性能|せいのう|කාර්ය සාධනය|performance
性別|せいべつ|ස්ත්‍රී පුරුෂ භේදය|sex; gender
可能性|かのうせい|හැකියාව; සිදුවිය හැකි බව|possibility
何時|なんじ|කීයටද|what time
何歳|なんさい|වයස කීයද|how old
何人|なんにん|කී දෙනෙක්ද|how many people
何回|なんかい|කී වතාවක්ද|how many times
先生|せんせい|ගුරුවරයා; ගුරුවරිය|teacher
先輩|せんぱい|ජ්‍යෙෂ්ඨයා|senior
行き先|いきさき|ගමනාන්තය|destination
先|さき|ඉදිරිය; පෙර|ahead; previous
生きる|いきる|ජීවත් වෙනවා|live
生魚|なまざかな|අමු මාළු|raw fish
一生|いっしょう|මුළු ජීවිතය|whole life
人生|じんせい|මිනිස් ජීවිතය|human life
`),
 lesson(3,'Days, months & years','日にち・曜日','📅',`
日|ひ|දවස; හිරු|day; sun
月|つき|සඳ|moon
火|ひ|ගින්න|fire
水|みず|වතුර|water
木|き|ගස; දැව|tree; wood
金|かね|මුදල්|money
土|つち|පස්|soil
日曜日|にちようび|ඉරිදා|Sunday
月曜日|げつようび|සඳුදා|Monday
火曜日|かようび|අඟහරුවාදා|Tuesday
水曜日|すいようび|බදාදා|Wednesday
木曜日|もくようび|බ්‍රහස්පතින්දා|Thursday
金曜日|きんようび|සිකුරාදා|Friday
土曜日|どようび|සෙනසුරාදා|Saturday
土日|どにち|සෙනසුරාදා සහ ඉරිදා|Saturday and Sunday
何曜日|なんようび|සතියේ කුමන දවසද|what day of the week
誕生日|たんじょうび|උපන් දිනය|birthday
生年月日|せいねんがっぴ|උපන් වර්ෂය, මාසය සහ දිනය|date of birth
日本|にほん|ජපානය|Japan
休日|きゅうじつ|නිවාඩු දිනය|holiday
今月|こんげつ|මේ මාසය|this month
毎月|まいつき|සෑම මාසයකම|every month
先月|せんげつ|පසුගිය මාසය|last month
正月|しょうがつ|අලුත් අවුරුද්ද|New Year
花火|はなび|ගිනිකෙළි|fireworks
火山|かざん|ගිනි කන්ද|volcano
火事|かじ|ගිනි අනතුර|fire accident
水色|みずいろ|ලා නිල් පාට|light blue
水泳|すいえい|පිහිනීම|swimming
水着|みずぎ|පිහිනුම් ඇඳුම|swimsuit
木材|もくざい|දැව|timber
木の葉|このは|ගස් කොළ|tree leaves
金魚|きんぎょ|රන් මාළුවා|goldfish
土地|とち|ඉඩම; භූමිය|land
毎日|まいにち|සෑම දිනකම|every day
毎年|まいとし|සෑම වසරකම|every year
毎週|まいしゅう|සෑම සතියකම|every week
毎朝|まいあさ|සෑම උදෑසනකම|every morning
一週間|いっしゅうかん|සතියක්|one week
週末|しゅうまつ|සති අන්තය|weekend
先週|せんしゅう|පසුගිය සතිය|last week
来週|らいしゅう|ඊළඟ සතිය|next week
第一|だいいち|පළමුවැනි; ප්‍රධාන|first; primary
第二外国語|だいにがいこくご|දෙවැනි විදේශ භාෂාව|second foreign language
年|とし|වසර; වයස|year; age
新年|しんねん|නව වසර|new year
二年生|にねんせい|දෙවැනි වසරේ ශිෂ්‍යයා|second-year student
去年|きょねん|පසුගිය වසර|last year
今年|ことし|මේ වසර|this year
過去|かこ|අතීතය|past
`),
 lesson(4,'Directions & travelling','方向・旅行','🧭',`
左|ひだり|වම|left
右|みぎ|දකුණ|right
上|うえ|උඩ; ඉහළ|above; up
下|した|යට; පහළ|below; down
中|なか|ඇතුළ; මැද|inside; middle
内|うち|ඇතුළත|within
外|そと|පිටත|outside
間|あいだ|අතර|between
東|ひがし|නැගෙනහිර|east
西|にし|බටහිර|west
南|みなみ|දකුණු දිශාව|south
北|きた|උතුර|north
左手|ひだりて|වම් අත|left hand
左側|ひだりがわ|වම් පැත්ත|left side
左折する|させつする|වමට හැරෙනවා|turn left
右手|みぎて|දකුණු අත|right hand
右側|みぎがわ|දකුණු පැත්ත|right side
右折する|うせつする|දකුණට හැරෙනවා|turn right
左右|さゆう|වම සහ දකුණ|left and right
年上|としうえ|වයසින් වැඩි|older
年下|としした|වයසින් අඩු|younger
上手|じょうず|දක්ෂ|skilful
下手|へた|අදක්ෂ|unskilful
上着|うわぎ|කබාය; උඩින් අඳින ඇඳුම|jacket
下着|したぎ|යට ඇඳුම|underwear
上級|じょうきゅう|උසස් මට්ටම|advanced level
上下|じょうげ|ඉහළ සහ පහළ|up and down
中国|ちゅうごく|චීනය|China
中学生|ちゅうがくせい|කනිෂ්ඨ උසස් පාසල් ශිෂ්‍යයා|junior high school student
国内|こくない|රට ඇතුළත|domestic
内側|うちがわ|ඇතුළු පැත්ත|inner side
外国|がいこく|විදේශ රට|foreign country
外国人|がいこくじん|විදේශිකයා|foreigner
外側|そとがわ|පිට පැත්ත|outer side
外見|がいけん|පිටත පෙනුම|outward appearance
時間|じかん|කාලය; පැය|time; hours
期間|きかん|කාල පරිච්ඡේදය|period
人間|にんげん|මිනිසා|human being
昼間|ひるま|දිවා කාලය|daytime
東側|ひがしがわ|නැගෙනහිර පැත්ත|east side
西側|にしがわ|බටහිර පැත්ත|west side
東南|とうなん|ගිනිකොන|southeast
東口|ひがしぐち|නැගෙනහිර පිටවීම|east exit
西口|にしぐち|බටහිර පිටවීම|west exit
東京|とうきょう|ටෝකියෝ|Tokyo
南西|なんせい|නිරිත|southwest
南側|みなみがわ|දකුණු පැත්ත|south side
南米|なんべい|දකුණු ඇමරිකාව|South America
南北|なんぼく|දකුණ සහ උතුර|south and north
北口|きたぐち|උතුරු පිටවීම|north exit
北東|ほくとう|ඊසාන|northeast
北側|きたがわ|උතුරු පැත්ත|north side
北海道|ほっかいどう|හොක්කයිදෝ|Hokkaido
東西|とうざい|නැගෙනහිර සහ බටහිර|east and west
側|がわ|පැත්ත (සංයුක්ත වචනවල)|side in compounds
この方|このかた|මේ තැනැත්තා; මේ තැනැත්තිය|this person, politely
両側|りょうがわ|දෙපැත්තම|both sides
行き方|いきかた|යන ආකාරය|way to go
方法|ほうほう|ක්‍රමය|method
使い方|つかいかた|භාවිත කරන ආකාරය|how to use
旅行|りょこう|සංචාරය|travel
旅行者|りょこうしゃ|සංචාරකයා|traveller
行く|いく|යනවා|go
行事|ぎょうじ|උත්සවය; වැඩසටහන|event
行列|ぎょうれつ|පෝලිම|queue
`),
 lesson(5,'Family & home','家族・家','🏠',`
家|いえ|නිවස|house
家族|かぞく|පවුල|family
大家|おおや|කුලී නිවසේ හිමිකරු|landlord
画家|がか|චිත්‍ර ශිල්පියා|painter
家事|かじ|ගෙදර වැඩ|housework
家具|かぐ|ගෘහ භාණ්ඩ|furniture
民族|みんぞく|ජන වර්ගය|ethnic group
水族館|すいぞくかん|ජලජ ජීවී ප්‍රදර්ශනාගාරය|aquarium
私|わたし|මම|I; me
私立|しりつ|පෞද්ගලික (ආයතනයක්)|private institution
私的|してき|පෞද්ගලික|personal
子供|こども|ළමයා; දරුවා|child
子犬|こいぬ|බලු පැටියා|puppy
様子|ようす|තත්ත්වය; පෙනුම|condition; appearance
父|ちち|මගේ පියා|my father
父親|ちちおや|පියා|father
お父さん|おとうさん|තාත්තා; වෙනත් අයෙකුගේ පියා|father, politely
祖父|そふ|මගේ සීයා|my grandfather
母|はは|මගේ මව|my mother
母親|ははおや|මව|mother
お母さん|おかあさん|අම්මා; වෙනත් අයෙකුගේ මව|mother, politely
祖母|そぼ|මගේ ආච්චි|my grandmother
母国|ぼこく|මව් රට|homeland
母語|ぼご|මව් භාෂාව|mother tongue
父母|ふぼ|මව සහ පියා|father and mother
父兄|ふけい|මව්පියන්; භාරකරුවන්|parents; guardians
兄|あに|මගේ අයියා|my elder brother
お兄さん|おにいさん|අයියා (ගෞරවයෙන්)|elder brother, politely
姉|あね|මගේ අක්කා|my elder sister
お姉さん|おねえさん|අක්කා (ගෞරවයෙන්)|elder sister, politely
弟|おとうと|මගේ මල්ලි|my younger brother
弟さん|おとうとさん|වෙනත් අයෙකුගේ මල්ලි|someone else's younger brother
妹|いもうと|මගේ නංගි|my younger sister
妹さん|いもうとさん|වෙනත් අයෙකුගේ නංගි|someone else's younger sister
兄弟|きょうだい|සහෝදරයන්; සහෝදර සහෝදරියන්|brothers; siblings
姉妹|しまい|සහෝදරියන්|sisters
弟子|でし|ශිෂ්‍යයා; අනුගාමිකයා|pupil; apprentice
来月|らいげつ|ඊළඟ මාසය|next month
来年|らいねん|ඊළඟ වසර|next year
来日する|らいにちする|ජපානයට පැමිණෙනවා|come to Japan
将来|しょうらい|අනාගතය|future
帰る|かえる|ආපසු යනවා|return
帰り道|かえりみち|ගෙදර එන මාර්ගය|way home
帰国する|きこくする|මව් රටට ආපසු යනවා|return to one's country
日帰り旅行|ひがえりりょこう|දිනකින් ආපසු එන සංචාරය|day trip
`),
 lesson(6,'Time & daily meals','時間・一日','🕰️',`
時|とき|වේලාව; අවස්ථාව|time; occasion
時々|ときどき|ඉඳහිට|sometimes
時期|じき|කාලය; සමය|period; season
時計|とけい|ඔරලෝසුව|clock
分かる|わかる|තේරෙනවා|understand
一分|いっぷん|මිනිත්තුවක්|one minute
二人分|ふたりぶん|දෙදෙනෙකුට ප්‍රමාණය|two portions
分野|ぶんや|ක්ෂේත්‍රය|field
分類する|ぶんるいする|වර්ග කරනවා|classify
今|いま|දැන්|now
今週|こんしゅう|මේ සතිය|this week
今晩|こんばん|අද රෑ|this evening
今日|きょう|අද|today
昔|むかし|ඉස්සර; අතීතයේ|long ago
次回|じかい|ඊළඟ වතාව|next time
昔話|むかしばなし|පැරණි කතාව; ජන කතාව|old tale
半分|はんぶん|භාගයක්|half
一時半|いちじはん|එකහමාර|half past one
半年|はんとし|අවුරුදු භාගයක්|half a year
前半|ぜんはん|පළමු භාගය|first half
後半|こうはん|දෙවැනි භාගය|second half
午前|ごぜん|පෙරවරු|a.m.
午後|ごご|පස්වරු|p.m.
前|まえ|ඉදිරිය; පෙර|front; before
駅前|えきまえ|දුම්රිය ස්ථානය ඉදිරිපිට|in front of the station
前回|ぜんかい|පසුගිය වතාව|last time
以前|いぜん|මීට පෙර|previously
後|あと|පසුව; ඉතිරිය|after; remainder
最後|さいご|අවසානය|last; end
今後|こんご|මෙතැන් සිට ඉදිරියට|from now on
朝|あさ|උදෑසන|morning
朝食|ちょうしょく|උදෑසන ආහාරය|breakfast
今朝|けさ|අද උදෑසන|this morning
昼|ひる|දවල්|noon; daytime
昼食|ちゅうしょく|දිවා ආහාරය|lunch
昼休み|ひるやすみ|දිවා විවේකය|lunch break
晩|ばん|හවස; රෑ|evening
晩ご飯|ばんごはん|රාත්‍රී ආහාරය|dinner
夜|よる|රාත්‍රිය|night
今夜|こんや|අද රාත්‍රිය|tonight
夜景|やけい|රාත්‍රී දර්ශනය|night view
毎晩|まいばん|සෑම රාත්‍රියකම|every night
夜中|よなか|මැදියම් රෑ|middle of the night
夕方|ゆうがた|සවස් කාලය|evening
夕日|ゆうひ|බැස යන හිරු|setting sun
以上|いじょう|හෝ ඊට වැඩි|at least; not less than
以下|いか|හෝ ඊට අඩු|at most; not more than
以後|いご|එතැන් සිට පසුව|after that
食べる|たべる|කනවා|eat
食堂|しょくどう|ආපන ශාලාව|dining hall
外食する|がいしょくする|පිටතින් ආහාර ගන්නවා|eat out
食事|しょくじ|ආහාර වේල|meal
断食|だんじき|ආහාර ගැනීමෙන් වැළකීම; උපවාසය|fasting
`),
 lesson(7,'Size, colours & new things','大きさ・色','🎨',`
大きい|おおきい|ලොකු|big
小さい|ちいさい|කුඩා|small
高い|たかい|උස; මිල අධික|high; tall; expensive
安い|やすい|මිල අඩු|cheap
新しい|あたらしい|අලුත්|new
古い|ふるい|පැරණි|old
近い|ちかい|ළඟ|near
早い|はやい|වේලාසන|early
白い|しろい|සුදු|white
黒い|くろい|කළු|black
赤い|あかい|රතු|red
青い|あおい|නිල්|blue
大学|だいがく|විශ්වවිද්‍යාලය|university
大雨|おおあめ|තද වැස්ස|heavy rain
大会|たいかい|තරගාවලිය; විශාල රැස්වීම|tournament; convention
大人|おとな|වැඩිහිටියා|adult
小学校|しょうがっこう|ප්‍රාථමික පාසල|primary school
小鳥|ことり|කුඩා කුරුල්ලා|small bird
小説|しょうせつ|නවකතාව|novel
高校生|こうこうせい|ජ්‍යෙෂ්ඨ උසස් පාසල් ශිෂ්‍යයා|high school student
高速道路|こうそくどうろ|අධිවේගී මාර්ගය|expressway
安心|あんしん|සැනසීම; සිතේ නිදහස|peace of mind
不安|ふあん|කනස්සල්ල; අවිනිශ්චිත බව|anxiety
安全|あんぜん|ආරක්ෂිත බව|safety
新学期|しんがっき|නව පාසල් වාරය|new school term
新聞|しんぶん|පුවත්පත|newspaper
新幹線|しんかんせん|ෂින්කන්සෙන් අධිවේගී දුම්රිය|bullet train
古本|ふるほん|පාවිච්චි කළ පොත|used book
中古品|ちゅうこひん|පාවිච්චි කළ භාණ්ඩ|second-hand goods
近道|ちかみち|කෙටි මාර්ගය|shortcut
最近|さいきん|මෑතකදී|recently
近所|きんじょ|අසල්වැසි ප්‍රදේශය|neighbourhood
最古|さいこ|ඉතා පැරණිම|oldest
早朝|そうちょう|හිමිදිරි උදෑසන|early morning
早口言葉|はやくちことば|දිව පැටලෙන වචන පෙළ|tongue twister
白人|はくじん|සුදු ජාතිකයා|white person
白髪|しらが|පැසුණු කෙස්|grey hair
白黒|しろくろ|සුදු සහ කළු|black and white
白紙|はくし|හිස් කඩදාසිය|blank paper
黒板|こくばん|කළු ලෑල්ල|blackboard
赤ちゃん|あかちゃん|බිළිඳා|baby
赤道|せきどう|සමකය|equator
赤字|あかじ|මූල්‍ය හිඟය; අලාභය|deficit
青年|せいねん|තරුණයා|young person
最大|さいだい|විශාලතම|largest
最高|さいこう|ඉහළම; හොඳම|highest; best
最初|さいしょ|මුලින්ම|first; beginning
最新|さいしん|අලුත්ම|latest
`),
 lesson(8,'Describing people & feelings','人の様子・気持ち','🌼',`
明るい|あかるい|දීප්තිමත්; සතුටු සිතින් සිටින|bright; cheerful
暗い|くらい|අඳුරු|dark
多い|おおい|බොහෝ|many
少ない|すくない|අඩු ප්‍රමාණයක්|few
悪い|わるい|නරක|bad
長い|ながい|දිග|long
忙しい|いそがしい|කාර්යබහුල|busy
楽しい|たのしい|විනෝදජනක|enjoyable
重い|おもい|බර|heavy
太い|ふとい|මහත; ඝන|thick
若い|わかい|තරුණ|young
正しい|ただしい|නිවැරදි|correct
好き|すき|කැමති|like
明け方|あけがた|අලුයම|dawn
明日|あした|හෙට|tomorrow
証明する|しょうめいする|සනාථ කරනවා|prove
暗記する|あんきする|කටපාඩම් කරනවා|memorise
明暗|めいあん|එළිය හා අඳුර|light and shade
大多数|だいたすう|විශාල බහුතරය|great majority
多様|たよう|විවිධ|diverse
多少|たしょう|යම් ප්‍රමාණයක්; ටිකක්|some; a little
少年|しょうねん|පිරිමි ළමයා|boy
少女|しょうじょ|ගැහැනු ළමයා|girl
少々|しょうしょう|ස්වල්පයක්|a little
悪人|あくにん|නරක පුද්ගලයා|bad person
悪化する|あっかする|නරක අතට හැරෙනවා|worsen
社長|しゃちょう|සමාගමේ ප්‍රධානියා|company president
長期|ちょうき|දිගු කාලය|long term
長所|ちょうしょ|හොඳ ගුණය; ශක්තිය|strong point
主|ぬし|හිමිකරු|owner
主な|おもな|ප්‍රධාන|main
主人|しゅじん|සැමියා; ස්වාමියා|husband; master
多忙|たぼう|ඉතා කාර්යබහුල|very busy
音楽|おんがく|සංගීතය|music
楽器|がっき|සංගීත භාණ්ඩය|musical instrument
娯楽|ごらく|විනෝදාස්වාදය|entertainment
楽園|らくえん|පාරාදීසය|paradise
重大|じゅうだい|බරපතළ|serious
体重|たいじゅう|ශරීරයේ බර|body weight
重要|じゅうよう|වැදගත්|important
貴重|きちょう|වටිනා; දුර්ලභ|valuable; precious
太鼓|たいこ|බෙරය|drum
太平洋|たいへいよう|පැසිෆික් සාගරය|Pacific Ocean
若者|わかもの|තරුණ පිරිස; තරුණයා|young people
老若男女|ろうにゃくなんにょ|වයස් හා ස්ත්‍රී පුරුෂ භේදයකින් තොරව සියලු දෙනා|young and old, men and women
正解|せいかい|නිවැරදි පිළිතුර|correct answer
正反対|せいはんたい|හරියටම විරුද්ධ|exact opposite
正式|せいしき|විධිමත්; නිල|formal; official
大好き|だいすき|ඉතා කැමති|like very much
好意|こうい|හොඳ හිත; හිතවත්කම|goodwill
`),
 lesson(9,'School, language & homework','学校・勉強','📚',`
習う|ならう|ඉගෙන ගන්නවා|learn
習慣|しゅうかん|පුරුද්ද; චාරිත්‍රය|habit; custom
練習|れんしゅう|පුහුණුව|practice
教える|おしえる|උගන්වනවා|teach
教室|きょうしつ|පන්ති කාමරය|classroom
教授|きょうじゅ|මහාචාර්යවරයා|professor
教育|きょういく|අධ්‍යාපනය|education
教科書|きょうかしょ|පාඩම් පොත|textbook
学ぶ|まなぶ|ඉගෙන ගන්නවා|study; learn
学年|がくねん|අධ්‍යයන වසර|school year
学生|がくせい|ශිෂ්‍යයා|student
学期|がっき|පාසල් වාරය|school term
学校|がっこう|පාසල|school
校舎|こうしゃ|පාසල් ගොඩනැගිල්ල|school building
校長|こうちょう|විදුහල්පති|principal
本|ほん|පොත|book
本棚|ほんだな|පොත් රාක්කය|bookshelf
見本|みほん|සාම්පලය; ආදර්ශය|sample
本当|ほんとう|ඇත්ත|truth
物語|ものがたり|කතාව|story
語学|ごがく|භාෂා අධ්‍යයනය|language study
日本語|にほんご|ජපන් භාෂාව|Japanese language
国語|こくご|ජාතික භාෂාව; පාසලේ ජපන් භාෂා විෂය|national language
紙|かみ|කඩදාසි|paper
紙くず|かみくず|ඉවත දැමූ කඩදාසි|wastepaper
折り紙|おりがみ|ඔරිගාමි; කඩදාසි නැමීම|origami
新聞紙|しんぶんし|පුවත්පත් කඩදාසි|newspaper paper
和紙|わし|ජපන් සම්ප්‍රදායික කඩදාසි|Japanese paper
門|もん|ගේට්ටුව|gate
専門|せんもん|විශේෂ ක්ෂේත්‍රය|speciality
校門|こうもん|පාසලේ ගේට්ටුව|school gate
門松|かどまつ|අලුත් අවුරුද්දේ පයින් හා උණ සැරසිල්ල|New Year pine decoration
文|ぶん|වාක්‍යය|sentence
文学|ぶんがく|සාහිත්‍යය|literature
文法|ぶんぽう|ව්‍යාකරණ|grammar
文章|ぶんしょう|ලිඛිත පාඨය; ඡේද සමූහය|passage; writing
文字|もじ|අක්ෂරය|letter; character
数字|すうじ|ඉලක්කම|number; numeral
活字|かつじ|මුද්‍රණ අකුර|printing type
漢字|かんじ|කන්ජි අක්ෂර|kanji
漢語|かんご|චීන සම්භවයක් ඇති ජපන් වචනය|Sino-Japanese word
仏|ほとけ|බුදුන්|Buddha
仏像|ぶつぞう|බුද්ධ ප්‍රතිමාව|Buddha statue
仏教|ぶっきょう|බුදු දහම|Buddhism
仏歯寺|ぶっしじ|දළදා මාලිගාව|Temple of the Tooth
宿|やど|නවාතැන|lodging
宿題|しゅくだい|ගෙදර වැඩ|homework
下宿する|げしゅくする|කුලී කාමරයක නවාතැන් ගන්නවා|lodge; board
問題|もんだい|ප්‍රශ්නය; ගැටලුව|question; problem
話題|わだい|කතාබහේ මාතෘකාව|topic
`),
 lesson(10,'Animals, nature & activities','動物・自然','🌿',`
犬|いぬ|බල්ලා|dog
番犬|ばんけん|මුර බල්ලා|watchdog
野良犬|のらいぬ|අයාලේ යන බල්ලා|stray dog
馬|うま|අශ්වයා|horse
子馬|こうま|අශ්ව පැටියා|foal
絵馬|えま|පැතුම් ලියන ලී පුවරුව|votive wooden tablet
馬車|ばしゃ|අශ්ව කරත්තය|horse-drawn carriage
鳥|とり|කුරුල්ලා|bird
鳥かご|とりかご|කුරුලු කූඩුව|birdcage
白鳥|はくちょう|හංසයා|swan
一石二鳥|いっせきにちょう|එක ක්‍රියාවකින් වාසි දෙකක්|two birds with one stone
牛|うし|ගවයා|cow; cattle
子牛|こうし|වසු පැටියා|calf
牛肉|ぎゅうにく|හරක් මස්|beef
水牛|すいぎゅう|මී හරකා|water buffalo
牛乳|ぎゅうにゅう|එළකිරි|milk
草|くさ|තණකොළ|grass
草花|くさばな|තෘණ හා මල් පැළෑටි|flowering plants
雑草|ざっそう|වල් පැළෑටි|weeds
薬草|やくそう|ඖෂධීය පැළෑටි|medicinal herb
草食|そうしょく|ශාක ආහාරයට ගැනීම|herbivory
効果|こうか|ප්‍රතිඵලය; බලපෑම|effect
結果|けっか|ප්‍රතිඵලය|result
果物|くだもの|පලතුරු|fruit
動物|どうぶつ|සතුන්|animals
自動|じどう|ස්වයංක්‍රීය|automatic
物|もの|දේ; භාණ්ඩය|thing
食べ物|たべもの|ආහාර|food
作物|さくもつ|වගා බෝග|crops
運動|うんどう|ව්‍යායාම; ක්‍රීඩා|exercise; sports
行動|こうどう|හැසිරීම; ක්‍රියාව|action; behaviour
人物|じんぶつ|පුද්ගලයා; චරිතය|person; character
生物学|せいぶつがく|ජීව විද්‍යාව|biology
林|はやし|කුඩා වනාන්තරය|grove
松林|まつばやし|පයින් වනාන්තරය|pine grove
植林する|しょくりんする|ගස් සිටුවනවා|plant trees
森|もり|වනාන්තරය|forest
森林|しんりん|වනාන්තර|forests
竹|たけ|උණ|bamboo
竹の子|たけのこ|උණ අංකුර|bamboo shoot
竹林|ちくりん|උණ වනාන්තරය|bamboo grove
池|いけ|පොකුණ|pond
古池|ふるいけ|පැරණි පොකුණ|old pond
電池|でんち|බැටරිය|battery
見る|みる|බලනවා|see; watch
見学|けんがく|නරඹා ඉගෙන ගැනීම|study visit
花見|はなみ|මල් නැරඹීම|flower viewing
意見|いけん|අදහස|opinion
寝る|ねる|නිදා ගන්නවා|sleep
昼寝|ひるね|දවල් කෙටි නින්ද|nap
寝室|しんしつ|නිදන කාමරය|bedroom
寝巻き|ねまき|රාත්‍රී ඇඳුම|nightclothes
歩く|あるく|ඇවිදිනවා|walk
歩道|ほどう|පදික වේදිකාව|pavement
進歩|しんぽ|දියුණුව|progress
散歩|さんぽ|ඇවිදීම|a walk
`),
 lesson(11,'Body & health','体・健康','🍵',`
体|からだ|ශරීරය|body
体育|たいいく|ශාරීරික අධ්‍යාපනය|physical education
人体|じんたい|මිනිස් සිරුර|human body
団体|だんたい|කණ්ඩායම; සංවිධානය|group
目|め|ඇස|eye
目上|めうえ|තනතුරෙන් හෝ වයසින් ජ්‍යෙෂ්ඨයා|senior
目下|めした|තනතුරෙන් හෝ වයසින් කනිෂ්ඨයා|junior
目的|もくてき|අරමුණ|purpose
耳|みみ|කන|ear
耳飾り|みみかざり|කන් ආභරණය|ear ornament
耳鼻科|じびか|කන් නාස උගුර ප්‍රතිකාර අංශය|ear, nose and throat department
口|くち|කට|mouth
入り口|いりぐち|ඇතුළුවීම|entrance
非常口|ひじょうぐち|හදිසි පිටවීම|emergency exit
人口|じんこう|ජනගහනය|population
歯|は|දත|tooth
歯車|はぐるま|දැති රෝදය|gear
虫歯|むしば|දිරා ගිය දත|decayed tooth
歯医者|はいしゃ|දන්ත වෛද්‍යවරයා|dentist
手|て|අත|hand
手紙|てがみ|ලිපිය|letter
運転手|うんてんしゅ|රියදුරා|driver
手間|てま|වැය වන කාලය හා ශ්‍රමය|time and effort
足|あし|කකුල; පාදය|leg; foot
足りる|たりる|ප්‍රමාණවත් වෙනවා|be sufficient
足音|あしおと|අඩි ශබ්දය|footsteps
遠足|えんそく|පාසල් විනෝද චාරිකාව|school excursion
満足する|まんぞくする|සෑහීමට පත් වෙනවා|be satisfied
心|こころ|හිත|heart; mind
心強い|こころづよい|ධෛර්යය දෙන; විශ්වාසය ඇති කරන|reassuring
心配|しんぱい|කනස්සල්ල|worry
心臓|しんぞう|හෘදය වස්තුව|heart organ
中心|ちゅうしん|මධ්‍යස්ථානය; කේන්ද්‍රය|centre
頭|あたま|හිස|head
頭文字|かしらもじ|වචනයේ මුල් අකුර|initial letter
頭金|あたまきん|මුල් ගෙවීම|down payment
口頭|こうとう|වාචික|oral
顔|かお|මුහුණ|face
笑顔|えがお|සිනහව; සිනාමුසු මුහුණ|smile
顔色|かおいろ|මුහුණේ පැහැය|complexion
首|くび|බෙල්ල|neck
首都|しゅと|අගනුවර|capital city
首相|しゅしょう|අගමැති|prime minister
手首|てくび|මැණික් කටුව|wrist
不便|ふべん|අපහසු; පහසුකම් අඩු|inconvenient
寝不足|ねぶそく|නින්ද අඩු වීම|lack of sleep
運動不足|うんどうぶそく|ව්‍යායාම අඩු වීම|lack of exercise
不満|ふまん|අතෘප්තිය|dissatisfaction
薬|くすり|බෙහෙත්|medicine
飲み薬|のみぐすり|බීමට ගන්නා බෙහෙත්|oral medicine
塗り薬|ぬりぐすり|සමේ ගාන බෙහෙත්|ointment
薬局|やっきょく|ඖෂධහල|pharmacy
薬指|くすりゆび|මුදු ඇඟිල්ල|ring finger
飲む|のむ|බොනවා|drink
飲み物|のみもの|පානය|beverage
飲食|いんしょく|කෑම සහ බීම|eating and drinking
痛い|いたい|රිදෙන|painful
頭痛|ずつう|හිසරදය|headache
`),
 lesson(12,'Weather & seasons','天気・四季','🌦️',`
天気|てんき|කාලගුණය|weather
天の川|あまのがわ|ක්ෂීරපථය|Milky Way
天国|てんごく|ස්වර්ගය|heaven
気温|きおん|වායු උෂ්ණත්වය|air temperature
人気|にんき|ජනප්‍රියත්වය|popularity
気分|きぶん|මනෝභාවය; හැඟීම|mood
気候|きこう|දේශගුණය|climate
雨|あめ|වැස්ස|rain
大雨|おおあめ|තද වැස්ස|heavy rain
雨天|うてん|වැසි සහිත කාලගුණය|rainy weather
雨雲|あまぐも|වැහි වලාකුළ|rain cloud
雨季|うき|වැසි සමය|rainy season
雪|ゆき|හිම|snow
雪祭り|ゆきまつり|හිම උත්සවය|snow festival
雪だるま|ゆきだるま|හිම මිනිසා|snowman
雪国|ゆきぐに|හිම වැටෙන ප්‍රදේශය|snow country
春|はる|වසන්තය|spring
春雨|はるさめ|වසන්ත වැස්ස; වීදුරු නූඩ්ල්ස්|spring rain; glass noodles
青春|せいしゅん|තරුණ විය|youth
春休み|はるやすみ|වසන්ත නිවාඩුව|spring vacation
春分の日|しゅんぶんのひ|වසන්ත විෂුව දිනය|Vernal Equinox Day
夏|なつ|ගිම්හානය|summer
夏休み|なつやすみ|ගිම්හාන නිවාඩුව|summer vacation
初夏|しょか|ගිම්හානයේ මුල් කාලය|early summer
秋|あき|සරත් කාලය|autumn
秋風|あきかぜ|සරත් සුළඟ|autumn wind
秋空|あきぞら|සරත් අහස|autumn sky
初秋|しょしゅう|සරත් කාලයේ මුල|early autumn
秋分の日|しゅうぶんのひ|සරත් විෂුව දිනය|Autumnal Equinox Day
冬|ふゆ|ශීත කාලය|winter
冬休み|ふゆやすみ|ශීත නිවාඩුව|winter vacation
冬服|ふゆふく|ශීත ඇඳුම්|winter clothes
四季|しき|ඍතු හතර|four seasons
強い|つよい|ශක්තිමත්|strong
強調する|きょうちょうする|අවධාරණය කරනවා|emphasise
暑い|あつい|උණුසුම් (කාලගුණය)|hot weather
暑中見舞い|しょちゅうみまい|ගිම්හාන සුබ පැතුම|summer greeting
寒い|さむい|සීතල (කාලගුණය)|cold weather
寒気|かんき|සීතල වාතය|cold air
温かい|あたたかい|උණුසුම් (දේවල්; හිතවත්කම)|warm object; warm-hearted
温度|おんど|උෂ්ණත්වය|temperature
温泉|おんせん|උණු දිය උල්පත|hot spring
体温|たいおん|ශරීර උෂ්ණත්වය|body temperature
度々|たびたび|නිතර නිතර|often
一度|いちど|එක් වරක්|once
制度|せいど|පද්ධතිය|system
支度|したく|සූදානම|preparation
空|そら|අහස|sky
青空|あおぞら|නිල් අහස|blue sky
空手|からて|කරාතේ|karate
空港|くうこう|ගුවන් තොටුපළ|airport
星|ほし|තරුව|star
星空|ほしぞら|තරු පිරි අහස|starry sky
火星|かせい|අඟහරු ග්‍රහයා|Mars
金星|きんせい|සිකුරු ග්‍රහයා|Venus
流れ星|ながれぼし|කඩා වැටෙන තරුව|shooting star
風|かぜ|සුළඟ|wind
台風|たいふう|ටයිෆූන් කුණාටුව|typhoon
風呂|ふろ|නාන ස්ථානය; නෑම|bath
風船|ふうせん|බැලුනය|balloon
風邪|かぜ|සෙම්ප්‍රතිශ්‍යාව|cold illness
`),
];
const lessonIcons=['📖','🗻','🍱','🏛️','🚉','👘','🚃','💭','🔢','🛠️','🌱','🎬','🗾','🎓'];
export const activityVocabulary:ActivityVocabularyLesson[]=alKanjiLessons.map(source=>{
 const original=originalActivityVocabulary.find(group=>group.number===source.number);
 const [title,japanese]=alVocabularyLessonTitles[source.number-13]||['',''];
 const extra=lesson(source.number,title,japanese,lessonIcons[source.number-13]||'🌸',alBookVocabulary[source.number]||'');
 const words=original?[...original.words]:[];
 for(const word of extra.words){if(!word.kanji||words.some(saved=>saved.kanji===word.kanji))continue;words.push({...word,id:'activity-'+source.number+'-'+(words.length+1)});}
 return {...(original||extra),words};
});
export const activityWordCount=activityVocabulary.reduce((sum,group)=>sum+group.words.length,0);
export function findActivityWords(group:ActivityVocabularyLesson,query:string){
 const term=query.trim().toLocaleLowerCase();
 return group.words.filter(word=>`${word.kanji} ${word.hiragana} ${word.meaning} ${word.english}`.toLocaleLowerCase().includes(term));
}
