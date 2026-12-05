import { useEffect,useRef,useState } from 'react';
import { Sparkles,Volume2,VolumeX } from 'lucide-react';
import './learning-reward.css';
const soundKey='td-learning-sounds';
let audio:AudioContext|undefined;
export function learningSoundEnabled(){try{return localStorage.getItem(soundKey)!=='off';}catch{return true;}}
export function unlockLearningAudio(){
 if(!learningSoundEnabled()||typeof window==='undefined')return;
 try{const Audio=window.AudioContext;if(!Audio)return;audio ||= new Audio();if(audio.state==='suspended')void audio.resume().catch(()=>{});}catch{/* Sound is optional. */}
}
export function playLearningSuccess(){
 if(!learningSoundEnabled())return;
 unlockLearningAudio();if(!audio||audio.state!=='running')return;
 try{const start=audio.currentTime;[523.25,659.25,783.99].forEach((note,index)=>{const oscillator=audio!.createOscillator(),gain=audio!.createGain(),at=start+index*.10;oscillator.type='sine';oscillator.frequency.value=note;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.045,at+.015);gain.gain.exponentialRampToValueAtTime(.001,at+.18);oscillator.connect(gain);gain.connect(audio!.destination);oscillator.start(at);oscillator.stop(at+.2);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};});}catch{/* A browser may block optional sound. */}
}
export function LearningSoundToggle(){
 const [enabled,setEnabled]=useState(learningSoundEnabled);
 useEffect(()=>{const unlock=()=>unlockLearningAudio();document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});return()=>{document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock);};},[]);
 return <button className="button small learning-sound-toggle" type="button" aria-pressed={enabled} aria-label={enabled?'Mute learning sounds':'Enable learning sounds'} onClick={()=>{const next=!enabled;setEnabled(next);try{localStorage.setItem(soundKey,next?'on':'off');}catch{/* Keep this visit usable. */}if(next)playLearningSuccess();}}>{enabled?<Volume2 size={16}/>:<VolumeX size={16}/>}Sound {enabled?'on':'off'}</button>;
}
export function LearningReward({message,active=false}:{message:string;active?:boolean}){
 const played=useRef(false);
 useEffect(()=>{if(active&&!played.current){played.current=true;playLearningSuccess();}},[active,message]);
 return <div className={'learning-reward'+(active?' is-celebrating':'')} role="status"><Sparkles size={24}/><div><strong>よくできました！</strong><span>{message}</span></div><span className="learning-reward-stars" aria-hidden="true">✦ ✿ ✧</span></div>;
}
