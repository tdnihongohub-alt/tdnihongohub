import {useEffect,useState} from 'react';

export const adminVoiceStorageKey='td-japanese-admin-voice-v1';
export const japaneseVoiceKey=(voice:SpeechSynthesisVoice)=>JSON.stringify([voice.voiceURI,voice.lang,voice.name]);
export function japaneseVoices(voices:SpeechSynthesisVoice[]){
 return [...new Map(voices.filter(voice=>/^ja(?:[-_]|$)/i.test(voice.lang)).map(voice=>[japaneseVoiceKey(voice),voice])).values()];
}
/** A learner always gets the engine's default ja-JP voice, even on an admin's device. */
export function selectedJapaneseVoice(voices:SpeechSynthesisVoice[],key:string,admin:boolean){
 return admin&&key?japaneseVoices(voices).find(voice=>japaneseVoiceKey(voice)===key):undefined;
}
function savedVoice(admin:boolean){
 if(!admin)return '';
 try{return localStorage.getItem(adminVoiceStorageKey)||'';}catch{return '';}
}
export function useJapaneseVoice(admin:boolean){
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]),[choice,setChoice]=useState(()=>savedVoice(admin));
 useEffect(()=>{setChoice(savedVoice(admin));},[admin]);
 useEffect(()=>{
  if(typeof window==='undefined'||!('speechSynthesis' in window)||!admin)return;
  const engine=window.speechSynthesis,refresh=()=>setVoices(japaneseVoices(engine.getVoices()));
  refresh();engine.addEventListener('voiceschanged',refresh);
  return()=>engine.removeEventListener('voiceschanged',refresh);
 },[admin]);
 function choose(key:string){
  if(!admin)return;
  setChoice(key);
  try{if(key)localStorage.setItem(adminVoiceStorageKey,key);else localStorage.removeItem(adminVoiceStorageKey);}catch{/* The selection still works for this visit. */}
 }
 return {admin,voices,choice:voices.some(voice=>japaneseVoiceKey(voice)===choice)?choice:'',choose,
  resolve:()=>selectedJapaneseVoice(typeof window!=='undefined'&&'speechSynthesis' in window?window.speechSynthesis.getVoices():[],choice,admin)};
}
