import { FestiveCorner } from './FestiveDecorations';
import { useEffect,useRef,useState } from 'react';
import { Link,useSearchParams } from 'react-router-dom';
import { alKanjiLessons } from './writing-al';
import { alLessonLabel } from './writing-characters';
import type { PointerEvent } from 'react';
import { ArrowLeft,ArrowRight,Pause,Play,RotateCcw,Eraser,Pencil } from 'lucide-react';
import { PublicLayout } from './Public';
import { Modal } from './ui';
import { writingSystems,kanaGroups,n5Categories } from './writing-characters';
import type { WritingCharacter,WritingSystem,KanaGroup,KanjiLevel } from './writing-characters';
import { editedWritingCharacters,publicVocabulary } from './vocabulary-catalog';
import { useVocabularyCatalog } from './use-vocabulary-catalog';
import { KanjiManager } from './VocabularyManagement';
import drawingData from '../public/credits/kanjivg-strokes.json';
import './japanese-writing.css';
import './vocabulary-practice.css';

type Drawing={paths:string[];labels:{x:number;y:number;number:number}[]};
const drawings=drawingData.characters as Record<string,Drawing>;
const colours=['#599fe0','#38ae8a','#e67f94','#b398dc','#da9b36','#438cb3','#bf719f','#679b54'];
const labelColours=['#285c93','#206c54','#a4405d','#6b4d94','#8d5e12','#245b7a','#824163','#3e652e'];
export const writingStrokeCount=(character:string)=>Array.from(character).reduce((sum,c)=>sum+(drawings[c]?.paths.length||0),0);
export function WritingDrawing({character,shown,numbers=true,animate=false,speed=700}:{character:string;shown?:number;numbers?:boolean;animate?:boolean;speed?:number}){
 const letters=Array.from(character),visible=shown??writingStrokeCount(character);
 let offset=0;
 return <svg className="writing-drawing" viewBox={'0 0 '+109*letters.length+' 109'} style={{aspectRatio:letters.length+'/1'}} role="img" aria-label={character+' stroke-order diagram'}>
  {letters.map((letter,index)=>{
   const drawing=drawings[letter],start=offset;offset+=drawing?.paths.length||0;
   return <g key={index} transform={'translate('+109*index+' 0)'}>
    <path className="writing-grid-lines" d="M54.5 4V105M4 54.5H105"/><rect className="writing-grid-border" x="4" y="4" width="101" height="101" rx="4"/>
    {drawing?<><g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">{drawing.paths.map((d,i)=><path key={'ghost'+i} d={d} className="writing-ghost"/>)}{drawing.paths.slice(0,Math.max(0,visible-start)).map((d,i)=><path key={i} d={d} pathLength={1} stroke={colours[(start+i)%colours.length]} className={animate&&start+i===visible-1?'writing-draw-stroke':''} style={{animationDuration:speed+'ms'}}/>)}</g>{numbers&&drawing.labels.slice(0,Math.max(0,visible-start)).map((label,i)=><text key={i} x={label.x} y={label.y} fill={labelColours[(start+i)%labelColours.length]} fontSize="6.5" fontFamily="sans-serif" fontWeight="700">{start+label.number}</text>)}</>:<text x="54.5" y="78" textAnchor="middle" fill="#74548c" fontSize="76" fontFamily="'Noto Sans JP',sans-serif">{letter}</text>}
   </g>;
  })}
 </svg>;
}
export function WritingPractice({entry,onClose,onPrevious,onNext}:{entry:WritingCharacter;onClose:()=>void;onPrevious:()=>void;onNext:()=>void}){
 const letters=Array.from(entry.character).length,total=writingStrokeCount(entry.character);
 const [shown,setShown]=useState(total),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(900),[numbers,setNumbers]=useState(true),[tracing,setTracing]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null),drawing=useRef(false);
 useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setShown(n=>Math.min(total,n+1)),speed);return()=>clearInterval(timer);},[playing,total,speed]);
 useEffect(()=>{if(shown<total||!playing)return;const timer=setTimeout(()=>setPlaying(false),speed);return()=>clearTimeout(timer);},[shown,total,playing,speed]);
 function draw(event:PointerEvent<HTMLCanvasElement>,start=false){const target=event.currentTarget,context=target.getContext('2d');if(!context)return;const bounds=target.getBoundingClientRect(),x=(event.clientX-bounds.left)*target.width/bounds.width,y=(event.clientY-bounds.top)*target.height/bounds.height;context.strokeStyle='#713e79';context.lineWidth=12;context.lineCap='round';context.lineJoin='round';if(start){context.beginPath();context.moveTo(x,y);context.lineTo(x+.1,y+.1);}else context.lineTo(x,y);context.stroke();}
 return <Modal title={entry.character+' · '+(entry.system==='kanji'?'Kanji':entry.system==='hiragana'?'Hiragana':'Katakana')} onClose={onClose}><div className="writing-practice">
  <div className="writing-practice-caption"><strong>{entry.reading}</strong>{entry.meaning&&<span lang="si">{entry.meaning}</span>}</div>
  <div className={'writing-paper'+(tracing?' is-tracing':'')+(letters>1?' writing-paper-compound':'')}><WritingDrawing character={entry.character} shown={shown} numbers={numbers} animate={playing} speed={speed}/><canvas ref={canvas} width={436*letters} height={436} aria-label={'Trace '+entry.character+' here using your finger or mouse'} style={{pointerEvents:tracing?'auto':'none'}} onPointerDown={e=>{drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);draw(e,true);}} onPointerMove={e=>{if(drawing.current)draw(e);}} onPointerUp={e=>{drawing.current=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drawing.current=false;}}/></div>
  <p className="writing-stroke-count" role="status">{total?`Stroke ${shown} of ${total}`:'Stroke drawing unavailable · trace the character below'}</p>
  {total>0&&<div className="writing-controls"><button type="button" className="button primary" onClick={()=>{if(playing)setPlaying(false);else{if(shown>=total)setShown(0);setPlaying(true);}}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play stroke order'}</button><button type="button" className="button" onClick={()=>{setShown(0);setPlaying(true);}}><RotateCcw size={16}/>Replay</button><button type="button" className="button" disabled={shown===0} onClick={()=>{setPlaying(false);setShown(n=>n-1);}}>Previous stroke</button><button type="button" className="button" disabled={shown===total} onClick={()=>{setPlaying(false);setShown(n=>n+1);}}>Next stroke</button></div>}
  <div className="writing-options"><label>Speed<select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={1300}>Slow</option><option value={900}>Normal</option><option value={550}>Fast</option></select></label><label><input type="checkbox" checked={numbers} onChange={e=>setNumbers(e.target.checked)}/>Show stroke numbers</label><button type="button" className={'button'+(tracing?' primary':'')} aria-pressed={tracing} onClick={()=>{setTracing(v=>!v);setPlaying(false);setShown(total);}}><Pencil size={16}/>{tracing?'Finish tracing':'Try writing'}</button>{tracing&&<button type="button" className="button" onClick={()=>canvas.current?.getContext('2d')?.clearRect(0,0,436*letters,436)}><Eraser size={16}/>Clear my writing</button>}</div>
  <p className="form-note">{tracing?'Trace over the guides with your finger, pen or mouse. This is practice, not automatic handwriting grading.':total?'Follow the numbered colours, one stroke at a time.':'Use the character as a writing guide. Animated stroke data is not available for this Kanji yet.'}</p>
  <div className="writing-letter-navigation"><button type="button" className="button" onClick={onPrevious}><ArrowLeft size={16}/>Previous character</button><button type="button" className="button" onClick={onNext}>Next character<ArrowRight size={16}/></button></div>
 </div></Modal>;
}
export function JapaneseWriting(){
 const [params]=useSearchParams();const requestedSet=params.get('set');
 const {rows:catalogRows,update:updateCatalog,teacher}=useVocabularyCatalog();
 const [system,setSystem]=useState<WritingSystem>(['al','n4','n5'].includes(requestedSet||'')?'kanji':'hiragana'),[search,setSearch]=useState(''),[selected,setSelected]=useState<WritingCharacter|null>(null);
 const [level,setLevel]=useState<KanjiLevel>(requestedSet==='al'?'al':requestedSet==='n4'?'n4':'n5'),[category,setCategory]=useState(()=>{const lesson=alKanjiLessons.find(item=>String(item.number)===params.get('lesson'));return requestedSet==='al'&&lesson?alLessonLabel(lesson):'all';}),[kanaGroup,setKanaGroup]=useState<KanaGroup|'all'>('all');
 const characters=editedWritingCharacters(catalogRows);
 const currentSetEntries=characters.filter(entry=>entry.system==='kanji'&&entry.level===level&&(level!=='al'||category==='all'||entry.categories?.includes(category)));
 const rows=characters.filter(entry=>entry.system===system&&(system==='kanji'?entry.level===level&&(category==='all'||entry.categories?.includes(category)):kanaGroup==='all'||entry.kanaGroup===kanaGroup)&&`${entry.character} ${entry.reading} ${entry.meaning||''} ${entry.aliases?.join(' ')||''} ${entry.categories?.join(' ')||''}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 const alGroup=publicVocabulary.find(group=>group.number===alKanjiLessons.find(lesson=>alLessonLabel(lesson)===category)?.number);
 const info=writingSystems.find(s=>s.id===system)!;
 function move(delta:number){if(!selected||!rows.length)return;setSelected(rows[(rows.findIndex(c=>c.character===selected.character)+delta+rows.length)%rows.length]);}
 return <PublicLayout><main className="container section japanese-writing-page"><header className="writing-welcome"><FestiveCorner/><span className="eyebrow">かく・おぼえる · WRITE A LITTLE, LEARN A LITTLE</span><h1>One character.<br/><em>A new beginning.</em></h1><p>Explore Hiragana, Katakana and Kanji. Watch the colours, follow the strokes, then try writing it yourself.</p><span className="writing-welcome-art" aria-hidden="true">あ ア 漢</span></header>
  <aside className="writing-vocabulary-link"><div><strong>Learn the words, too.</strong><p>26 A/L book lessons plus い形容詞 and な形容詞, with readings, Sinhala meanings and practice cards.</p></div><Link className="button" to={level==='al'&&category!=='all'?'/vocabulary?lesson=activity-'+alKanjiLessons.find(lesson=>alLessonLabel(lesson)===category)?.number:'/vocabulary'}>Vocabulary practice<ArrowRight size={16}/></Link></aside>
  <nav className="writing-system-tabs" aria-label="Japanese writing systems">{writingSystems.map(item=><button type="button" key={item.id} aria-pressed={system===item.id} className={system===item.id?'active':''} onClick={()=>{setSystem(item.id);setSearch('');}}><span lang="ja">{item.jp}</span><strong>{item.title}</strong><small>{item.id==='kanji'?'N5 · N4 · A/L Kanji':'Basic · voiced · combinations'}</small></button>)}</nav>
  <div className="writing-library-heading"><div><h2>{info.title} writing cards</h2><p>{info.description}</p></div><label className="form-field">Find a character<input type="search" placeholder="あ, shi, ア, 山…" value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
  {system==='kanji'?<div className="writing-filters"><div className="writing-set-buttons" aria-label="Kanji study set">{(['n5','n4','al'] as const).map(value=><button type="button" key={value} aria-pressed={level===value} className={level===value?'active':''} onClick={()=>{setLevel(value);setCategory('all');setSearch('');}}>{value==='n5'?'N5 · Your study set':value==='n4'?'N4 · From your Kanji list':'A/L Kanji · 26 lessons'}</button>)}</div>{level!=='n4'&&<label>{level==='al'?'Lesson':'Category'}<select aria-label="Kanji category" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{level==='al'?'All 26 lessons':'All categories'}</option>{(level==='al'?alKanjiLessons.map(lesson=>({title:alLessonLabel(lesson)})):[...n5Categories,{title:'Teacher additions'}]).map(group=><option key={group.title} value={group.title}>{group.title}</option>)}</select></label>}{teacher&&(level!=='al'||alGroup)&&<KanjiManager level={level} group={alGroup} entries={currentSetEntries} rows={catalogRows} update={updateCatalog}/>}<span className="writing-result-count" role="status">{rows.length} writing cards</span></div>:<div className="writing-filters"><label>Sounds<select aria-label="Kana sound group" value={kanaGroup} onChange={e=>{setKanaGroup(e.target.value as KanaGroup|'all');setSearch('');}}>{kanaGroups.map(group=><option key={group.id} value={group.id}>{system==='katakana'?group.label.replace(/[\u3041-\u3096]/g,c=>String.fromCodePoint(c.codePointAt(0)!+0x60)):group.label}</option>)}<option value="all">All sounds</option></select></label><span className="writing-result-count" role="status">{rows.length} writing cards</span></div>}
  <p className="writing-sound-tip">Public and free · No sign-in needed. Open this page online once to save all writing cards for offline practice.</p>
  {system!=='kanji'&&<p className="writing-sound-tip">{kanaGroup==='combinations'?'きゃ = ki + small ya → kya. Say the pair as one sound. ちゃ・ちゅ・ちょ are cha・chu・cho.':kanaGroup==='voiced'?'Add ゛ for voiced sounds (か → が, た → だ), or ゜ for p sounds (は → ぱ). ぢ and づ are usually pronounced ji and zu.':kanaGroup==='small'?'Small ゃ・ゅ・ょ join the kana before them. Small っ briefly holds the next consonant; it is not pronounced “tsu”.':kanaGroup==='all'?'All sounds are shown, including voiced sounds and combinations. Use the Sounds filter whenever you want a smaller set.':'Start with the basic sounds, then choose voiced sounds or combinations above.'}</p>}
  <div className="writing-card-grid">{rows.map((entry,i)=><button type="button" className={'writing-character-card writing-tone-'+i%3} key={entry.level+':'+entry.character} aria-label={'Practise '+entry.character+', '+entry.reading} onClick={()=>setSelected(entry)}><span className="writing-card-illustration"><WritingDrawing character={entry.character}/></span><span className="writing-card-label"><strong>{entry.level==='al'?'A/L Kanji':entry.level?entry.level.toUpperCase():info.title} <b lang="ja">「{entry.character}」</b></strong><span>{entry.reading}</span>{entry.meaning&&<span lang="si">{entry.meaning}</span>}<small>Watch & try writing <ArrowRight size={13}/></small></span></button>)}</div>{!rows.length&&<p className="notice-bar">No matching character in this set. Try another search or choose All sounds.</p>}
  <p className="writing-kana-note">{system==='kanji'?'These teacher-selected study sets can overlap. They include selected compounds; readings vary by word.':'を / ヲ are written “wo” in the chart and pronounced “o” when used as a particle. Combinations are written from left to right, with the second kana small.'}</p>
  <footer className="writing-credits">Stroke drawings: <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener noreferrer">KanjiVG · Ulrich Apel</a>, <a href="/credits/KanjiVG-COPYING.txt">CC BY-SA 3.0</a>. Colours, guides and animation adapted for TD Nihongo HUB. <a href="/credits/kanjivg-strokes.json">Download the adapted stroke data</a>. These drawings follow reference stroke data.</footer>
  {selected&&<WritingPractice key={selected.system+':'+selected.level+':'+selected.character} entry={selected} onClose={()=>setSelected(null)} onPrevious={()=>move(-1)} onNext={()=>move(1)}/>}
 </main></PublicLayout>;
}
