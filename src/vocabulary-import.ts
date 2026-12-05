import type { KanjiCard } from './flashcards';
import type { FormQuestion } from './assignment-scheduling';
export type VocabularyMode='reading'|'meaning'|'kanji';
const headings=new Set(['日本語','ひらがな','සිංහල තේරුම','සිංහල තේරුම්','kanji','hiragana','meaning','japanese','reading']);
function csvCells(line:string){let quoted=false,cell='';const cells:string[]=[];for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quoted&&line[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){cells.push(cell.trim());cell='';}else cell+=c;}if(quoted)throw Error('Close the quotation marks in the CSV row.');cells.push(cell.trim());return cells;}
export function parseVocabulary(text:string):KanjiCard[]{
 if(text.length>100000)throw Error('Paste up to 100 vocabulary rows at a time.');
 const lines=text.replace(/\r/g,'').split('\n').map(line=>line.replace(/^\s*(?:\d+[.)]\s+|[•ü✓✔-]\s*)/,'').trim()).filter(line=>line&&!/^#{1,6}\s/.test(line)&&!/^\|?[\s:|-]+\|?$/.test(line)&&!headings.has(line.toLowerCase()));
 const rows:string[][]=[];let pending:string[]=[];
 for(const line of lines){
  const split=/\t|\||→|\s–\s|\s->\s/.test(line)?line.split(/\s*(?:\t+|\||→|\s+–\s+|\s+->\s+)\s*/).filter(Boolean):line.includes(',')?csvCells(line):[line];
  if(split.length===3){if(pending.length)throw Error('A row is incomplete. Use Japanese | Hiragana | Sinhala meaning on each line.');if(split.every(cell=>headings.has(cell.toLowerCase())))continue;rows.push(split);}
  else if(split.length===1){pending.push(split[0]);if(pending.length===3){rows.push(pending);pending=[];}}
  else throw Error('Each row needs exactly three columns: Japanese | Hiragana | Sinhala meaning.');
 }
 if(pending.length||!rows.length)throw Error('Add complete rows: Japanese | Hiragana | Sinhala meaning.');
 const unique=new Map<string,KanjiCard>();
 for(const cells of rows){const [kanji,hiragana,meaning]=cells.map(cell=>cell.trim());
  if(!kanji||!hiragana||!meaning||kanji.length>40||hiragana.length>100||meaning.length>200)throw Error('Check each row: word up to 40 characters, reading up to 100 and meaning up to 200.');
  const key=[kanji,hiragana,meaning].join('\0');if(!unique.has(key))unique.set(key,{id:'vocab-'+unique.size,kanji,hiragana,meaning});
 }
 if(unique.size>100)throw Error('Use up to 100 different vocabulary rows at a time.');
 return [...unique.values()];
}
export function vocabularyQuestions(selected:KanjiCard[],bank:KanjiCard[],mode:VocabularyMode,prefix:string):FormQuestion[]{
 if(!selected.length||selected.length>20)throw Error('Select between 1 and 20 rows for this quiz.');
 return selected.map((word,index)=>{
  const answer=(c:KanjiCard)=>mode==='reading'?c.hiragana:mode==='meaning'?c.meaning:c.kanji;
  const correct=answer(word),alternatives=[...new Set(bank.filter(c=>c.kanji!==word.kanji&&c.hiragana!==word.hiragana&&c.meaning!==word.meaning).map(answer))].filter(x=>x!==correct);
  if(alternatives.length<3)throw Error(`Add more different vocabulary for “${word.kanji}”. Four distinct answer options are needed.`);
  const start=index%alternatives.length,options=Array.from({length:3},(_,i)=>alternatives[(start+i)%alternatives.length]);
  options.splice(index%4,0,correct);
  return {id:`${prefix}-${index+1}`,type:'choice',required:true,label:mode==='reading'?`「${word.kanji}」හි හිරගන කියවීම තෝරන්න。`:mode==='meaning'?`「${word.kanji}（${word.hiragana}）」හි සිංහල තේරුම තෝරන්න。`:`${word.hiragana} — ${word.meaning}。නිවැරදි ජපන් වචනය තෝරන්න。`,options,correctOption:index%4,explanation:`${word.kanji}（${word.hiragana}）— ${word.meaning}`};
 });
}
export function vocabularyNote(cards:KanjiCard[]){return cards.map(c=>`${c.kanji}（${c.hiragana}）\n${c.meaning}`).join('\n\n');}
