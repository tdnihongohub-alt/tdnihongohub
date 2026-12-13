import { useContext } from 'react';
import { AppContext } from './store';
import { useJapaneseVoice } from './japanese-voice';
import { JapaneseVoiceControl } from './JapaneseVoiceControl';
import { useEffect,useState } from 'react';
import { Square,Volume2 } from 'lucide-react';
import './japanese-read-aloud.css';

export function japaneseSpeechLines(text:string){
 return text.split(/\n+/).map(line=>line.trim()).filter(line=>/[\u3040-\u30ff\u3400-\u9fff]/u.test(line)&&line.length>2);
}
export function JapaneseReadAloud({text,hideTranscript=false}:{text:string;hideTranscript?:boolean}){
 const context=useContext(AppContext),voiceSettings=useJapaneseVoice(context?.identity?.teacher===true);
 const [rate,setRate]=useState(.85),[message,setMessage]=useState(''),[active,setActive]=useState(-1);
 const lines=japaneseSpeechLines(text);
 useEffect(()=>()=>{window.speechSynthesis?.cancel();},[]);
 if(!lines.length)return null;
 function stop(){window.speechSynthesis?.cancel();setActive(-1);}
 function speak(index:number,all=false){
  if(!('speechSynthesis' in window)){setMessage('Japanese speech is unavailable in this browser.');return;}
  stop();setMessage('');
  const voice=voiceSettings.resolve();
  const selected=all?lines.map((line,i)=>({line,i})).slice(index):[{line:lines[index],i:index}];
  for(const {line,i} of selected){
   const spoken=line.replace(/^[A-ZＡ-Ｚ][\s:：]+/u,'');
   const utterance=new SpeechSynthesisUtterance(spoken);utterance.lang='ja-JP';utterance.rate=rate;
   if(voice)utterance.voice=voice;
   utterance.onstart=()=>setActive(i);utterance.onend=()=>{if(i===selected.at(-1)?.i)setActive(-1);};
   utterance.onerror=event=>{setActive(-1);if(!['canceled','interrupted'].includes(event.error))setMessage('Could not play Japanese speech. Check your device’s Japanese voice settings.');};
   window.speechSynthesis.speak(utterance);
  }
 }
 return <div className="japanese-read-aloud"><div className="actions"><button type="button" className="button small" onClick={()=>speak(0,true)}><Volume2 size={16}/>Listen in Japanese</button><button type="button" className="button small" onClick={stop}><Square size={14}/>Stop</button><label>Speed<select aria-label="Japanese reading speed" value={rate} onChange={event=>setRate(Number(event.target.value))}><option value={.65}>Slow</option><option value={.85}>Natural</option><option value={1}>Fast</option></select></label></div><JapaneseVoiceControl settings={voiceSettings} onPreview={()=>speak(0)}/>{!hideTranscript&&<details><summary>Listen to a line · {lines.length} lines</summary><div className="japanese-speech-lines">{lines.map((line,index)=><button className={active===index?'active':''} type="button" key={index} onClick={()=>speak(index)}><Volume2 size={14}/><span lang="ja">{line}</span></button>)}</div></details>}{message&&<p role="status">{message}</p>}<small>Computer-read Japanese · voices depend on your device.</small></div>;
}
