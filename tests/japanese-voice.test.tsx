import React from 'react';
import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {AppContext} from '../src/store';
import {emptyData} from '../src/domain';
import {InterviewPractice} from '../src/InterviewPractice';
import {JapaneseReadAloud} from '../src/JapaneseReadAloud';
import {japaneseVoices,japaneseVoiceKey,selectedJapaneseVoice} from '../src/japanese-voice';

const voices=[
 {voiceURI:'one',name:'Japanese Voice One',lang:'ja-JP',localService:true,default:true},
 {voiceURI:'two',name:'Japanese Voice Two',lang:'ja-JP',localService:false,default:false},
 {voiceURI:'english',name:'English',lang:'en-US',localService:true,default:false},
] as SpeechSynthesisVoice[];
describe('admin-only Japanese voice and answer tools',()=>{
 it('offers only Japanese voices, without duplicating or inventing choices',()=>{
  expect(japaneseVoices([...voices,voices[0]])).toEqual(voices.slice(0,2));
  expect(japaneseVoices([])).toEqual([]);
 });
 it('never applies an admin selection to student or visitor playback',()=>{
  const chosen=japaneseVoiceKey(voices[1]);
  expect(selectedJapaneseVoice(voices,chosen,true)).toBe(voices[1]);
  expect(selectedJapaneseVoice(voices,chosen,false)).toBeUndefined();
  expect(selectedJapaneseVoice(voices,'',true)).toBeUndefined();
  expect(selectedJapaneseVoice(voices,'voice-not-on-this-device',true)).toBeUndefined();
 });
 it('keeps the complete screenshot answer section exclusive to admins',()=>{
  for(const teacher of [true,false]){
   const html=renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),identity:{uid:'account',teacher},demo:false} as any}><MemoryRouter><InterviewPractice/></MemoryRouter></AppContext.Provider>);
   for(const text of ['Your answer in Japanese','Speak answer','Hear my answer','Interviewer reply','Voice speed','Admin Japanese voice','Preview voice'])expect(html.includes(text)).toBe(teacher);
   expect(html).toContain('Listen to Japanese interview question');
   expect(html).toContain('Listen to sample answer A');
  }
 });
 it('keeps voice selection admin-only in listening quizzes and notes too',()=>{
  for(const teacher of [true,false]){
   const html=renderToStaticMarkup(<AppContext.Provider value={{identity:{teacher}} as any}><JapaneseReadAloud text="あした、九時に来てください。" hideTranscript/></AppContext.Provider>);
   expect(html.includes('Admin Japanese voice')).toBe(teacher);
   expect(html).toContain('Listen in Japanese');
   expect(html).not.toContain('あした、九時に来てください。');
  }
 });
});
