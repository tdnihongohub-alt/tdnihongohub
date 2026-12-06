export type WritingSystem='hiragana'|'katakana'|'kanji';
export type WritingCharacter={character:string;reading:string;meaning?:string;system:WritingSystem};
const kanaRows=[
 ['あいうえお','アイウエオ','a i u e o'],['かきくけこ','カキクケコ','ka ki ku ke ko'],['さしすせそ','サシスセソ','sa shi su se so'],
 ['たちつてと','タチツテト','ta chi tsu te to'],['なにぬねの','ナニヌネノ','na ni nu ne no'],['はひふへほ','ハヒフヘホ','ha hi fu he ho'],
 ['まみむめも','マミムメモ','ma mi mu me mo'],['やゆよ','ヤユヨ','ya yu yo'],['らりるれろ','ラリルレロ','ra ri ru re ro'],['わをん','ワヲン','wa wo n'],
];
const basicKanji=[['一','いち','එක'],['二','に','දෙක'],['三','さん','තුන'],['四','よん','හතර'],['五','ご','පහ'],['六','ろく','හය'],['七','なな','හත'],['八','はち','අට'],['九','きゅう','නවය'],['十','じゅう','දහය'],['日','ひ / にち','හිරු / දවස'],['月','つき / げつ','සඳ / මාසය'],['火','ひ / か','ගින්න'],['水','みず / すい','වතුර'],['木','き / もく','ගස'],['金','かね / きん','මුදල් / රන්'],['土','つち / ど','පස'],['人','ひと / じん','පුද්ගලයා'],['山','やま / さん','කන්ද'],['川','かわ','ගඟ']];
export const writingCharacters:WritingCharacter[]=[
 ...(['hiragana','katakana'] as const).flatMap((system,script)=>kanaRows.flatMap(row=>Array.from(row[script]).map((character,i)=>({character,system,reading:row[2].split(' ')[i]})))),
 ...basicKanji.map(([character,reading,meaning])=>({character,reading,meaning,system:'kanji' as const})),
];
export const writingSystems=[{id:'hiragana',title:'Hiragana',jp:'ひらがな',count:46,description:'The 46 basic hiragana characters.'},{id:'katakana',title:'Katakana',jp:'カタカナ',count:46,description:'The 46 basic katakana characters.'},{id:'kanji',title:'Kanji',jp:'漢字',count:20,description:'Start with 20 everyday kanji. Kanji have several readings; examples are shown here.'}] as const;
