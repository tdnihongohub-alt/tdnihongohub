import { useEffect,useRef,useState } from 'react';
import type { PointerEvent } from 'react';
import { ArrowLeft,ArrowRight,Pause,Play,RotateCcw,Eraser,Pencil } from 'lucide-react';
import { PublicLayout } from './Public';
import { Modal } from './ui';
import { writingCharacters,writingSystems } from './writing-characters';
import type { WritingCharacter,WritingSystem } from './writing-characters';
import drawingData from '../public/credits/kanjivg-strokes.json';
import './japanese-writing.css';

type Drawing={paths:string[];labels:{x:number;y:number;number:number}[]};
const drawings=drawingData.characters as Record<string,Drawing>;
const colours=['#599fe0','#38ae8a','#e67f94','#b398dc','#da9b36','#438cb3','#bf719f','#679b54'];
const labelColours=['#285c93','#206c54','#a4405d','#6b4d94','#8d5e12','#245b7a','#824163','#3e652e'];
export function WritingDrawing({character,shown,numbers=true,animate=false,speed=700}:{character:string;shown?:number;numbers?:boolean;animate?:boolean;speed?:number}){
 const drawing=drawings[character],visible=shown??drawing.paths.length;
 return <svg className="writing-drawing" viewBox="0 0 109 109" role="img" aria-label={character+' stroke-order diagram'}>
  <path className="writing-grid-lines" d="M54.5 4V105M4 54.5H105"/><rect className="writing-grid-border" x="4" y="4" width="101" height="101" rx="4"/>
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">{drawing.paths.map((d,i)=><path key={'ghost'+i} d={d} className="writing-ghost"/>)}{drawing.paths.slice(0,visible).map((d,i)=><path key={i} d={d} pathLength={1} stroke={colours[i%colours.length]} className={animate&&i===visible-1?'writing-draw-stroke':''} style={{animationDuration:speed+'ms'}}/>)}</g>
  {numbers&&drawing.labels.slice(0,visible).map((label,i)=><text key={i} x={label.x} y={label.y} fill={labelColours[i%labelColours.length]} fontSize="6.5" fontFamily="sans-serif" fontWeight="700">{label.number}</text>)}
 </svg>;
}
function WritingPractice({entry,onClose,onPrevious,onNext}:{entry:WritingCharacter;onClose:()=>void;onPrevious:()=>void;onNext:()=>void}){
 const total=drawings[entry.character].paths.length;
 const [shown,setShown]=useState(total),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(900),[numbers,setNumbers]=useState(true),[tracing,setTracing]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null),drawing=useRef(false);
 useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setShown(n=>Math.min(total,n+1)),speed);return()=>clearInterval(timer);},[playing,total,speed]);
 useEffect(()=>{if(shown<total||!playing)return;const timer=setTimeout(()=>setPlaying(false),speed);return()=>clearTimeout(timer);},[shown,total,playing,speed]);
 function draw(event:PointerEvent<HTMLCanvasElement>,start=false){const target=event.currentTarget,context=target.getContext('2d');if(!context)return;const bounds=target.getBoundingClientRect(),x=(event.clientX-bounds.left)*target.width/bounds.width,y=(event.clientY-bounds.top)*target.height/bounds.height;context.strokeStyle='#713e79';context.lineWidth=12;context.lineCap='round';context.lineJoin='round';if(start){context.beginPath();context.moveTo(x,y);context.lineTo(x+.1,y+.1);}else context.lineTo(x,y);context.stroke();}
 return <Modal title={entry.character+' · '+(entry.system==='kanji'?'Kanji':entry.system==='hiragana'?'Hiragana':'Katakana')} onClose={onClose}><div className="writing-practice">
  <div className="writing-practice-caption"><strong>{entry.reading}</strong>{entry.meaning&&<span lang="si">{entry.meaning}</span>}</div>
  <div className={'writing-paper'+(tracing?' is-tracing':'')}><WritingDrawing character={entry.character} shown={shown} numbers={numbers} animate={playing} speed={speed}/><canvas ref={canvas} width={436} height={436} aria-label={'Trace '+entry.character+' here using your finger or mouse'} style={{pointerEvents:tracing?'auto':'none'}} onPointerDown={e=>{drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);draw(e,true);}} onPointerMove={e=>{if(drawing.current)draw(e);}} onPointerUp={e=>{drawing.current=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drawing.current=false;}}/></div>
  <p className="writing-stroke-count" role="status">Stroke {shown} of {total}</p>
  <div className="writing-controls"><button type="button" className="button primary" onClick={()=>{if(playing)setPlaying(false);else{if(shown>=total)setShown(0);setPlaying(true);}}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play stroke order'}</button><button type="button" className="button" onClick={()=>{setShown(0);setPlaying(true);}}><RotateCcw size={16}/>Replay</button><button type="button" className="button" disabled={shown===0} onClick={()=>{setPlaying(false);setShown(n=>n-1);}}>Previous stroke</button><button type="button" className="button" disabled={shown===total} onClick={()=>{setPlaying(false);setShown(n=>n+1);}}>Next stroke</button></div>
  <div className="writing-options"><label>Speed<select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={1300}>Slow</option><option value={900}>Normal</option><option value={550}>Fast</option></select></label><label><input type="checkbox" checked={numbers} onChange={e=>setNumbers(e.target.checked)}/>Show stroke numbers</label><button type="button" className={'button'+(tracing?' primary':'')} aria-pressed={tracing} onClick={()=>{setTracing(v=>!v);setPlaying(false);setShown(total);}}><Pencil size={16}/>{tracing?'Finish tracing':'Try writing'}</button>{tracing&&<button type="button" className="button" onClick={()=>canvas.current?.getContext('2d')?.clearRect(0,0,436,436)}><Eraser size={16}/>Clear my writing</button>}</div>
  <p className="form-note">{tracing?'Trace over the guides with your finger, pen or mouse. This is practice, not automatic handwriting grading.':'Follow the numbered colours, one stroke at a time.'}</p>
  <div className="writing-letter-navigation"><button type="button" className="button" onClick={onPrevious}><ArrowLeft size={16}/>Previous character</button><button type="button" className="button" onClick={onNext}>Next character<ArrowRight size={16}/></button></div>
 </div></Modal>;
}
export function JapaneseWriting(){
 const [system,setSystem]=useState<WritingSystem>('hiragana'),[search,setSearch]=useState(''),[selected,setSelected]=useState<WritingCharacter|null>(null);
 const rows=writingCharacters.filter(entry=>entry.system===system&&`${entry.character} ${entry.reading} ${entry.meaning||''}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 const info=writingSystems.find(s=>s.id===system)!;
 function move(delta:number){if(!selected||!rows.length)return;setSelected(rows[(rows.findIndex(c=>c.character===selected.character)+delta+rows.length)%rows.length]);}
 return <PublicLayout><main className="container section japanese-writing-page"><header className="writing-welcome"><span className="eyebrow">かく・おぼえる · WRITE A LITTLE, LEARN A LITTLE</span><h1>One character.<br/><em>A new beginning.</em></h1><p>Explore Hiragana, Katakana and Kanji. Watch the colours, follow the strokes, then try writing it yourself.</p><span className="writing-welcome-art" aria-hidden="true">あ ア 漢</span></header>
  <nav className="writing-system-tabs" aria-label="Japanese writing systems">{writingSystems.map(item=><button type="button" key={item.id} aria-pressed={system===item.id} className={system===item.id?'active':''} onClick={()=>{setSystem(item.id);setSearch('');}}><span lang="ja">{item.jp}</span><strong>{item.title}</strong><small>{item.count} {item.id==='kanji'?'starter kanji':'basic characters'}</small></button>)}</nav>
  <div className="writing-library-heading"><div><h2>{info.title} writing cards</h2><p>{info.description}</p></div><label className="form-field">Find a character<input type="search" placeholder="あ, shi, ア, 山…" value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
  <div className="writing-card-grid">{rows.map((entry,i)=><button type="button" className={'writing-character-card writing-tone-'+i%3} key={entry.character} aria-label={'Practise '+entry.character+', '+entry.reading} onClick={()=>setSelected(entry)}><span className="writing-card-illustration"><WritingDrawing character={entry.character}/></span><span className="writing-card-label"><strong>{info.title} <b lang="ja">「{entry.character}」</b></strong><span>{entry.reading}</span>{entry.meaning&&<span lang="si">{entry.meaning}</span>}<small>Watch & try writing <ArrowRight size={13}/></small></span></button>)}</div>{!rows.length&&<p className="notice-bar">No matching character in this set. Try another search.</p>}
  <p className="writing-kana-note">を / ヲ are written “wo” in the chart and pronounced “o” when used as a particle. Small kana and voiced combinations are not included in these basic charts.</p>
  <footer className="writing-credits">Stroke drawings: <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener noreferrer">KanjiVG · Ulrich Apel</a>, <a href="/credits/KanjiVG-COPYING.txt">CC BY-SA 3.0</a>. Colours, guides and animation adapted for TD Nihongo HUB. <a href="/credits/kanjivg-strokes.json">Download the adapted stroke data</a>. These drawings follow reference stroke data.</footer>
  {selected&&<WritingPractice key={selected.character} entry={selected} onClose={()=>setSelected(null)} onPrevious={()=>move(-1)} onNext={()=>move(1)}/>}
 </main></PublicLayout>;
}
