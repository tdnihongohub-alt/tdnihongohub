import React from 'react';
import { describe,expect,it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { InterviewPractice } from '../src/InterviewPractice';
import questions from '../src/interview-questions.json';

describe('public interview practice',()=>{
 it('includes every question and all three sample answers from the deck',()=>{
  expect(questions).toHaveLength(100);
  expect(questions.map(question=>question.id)).toEqual(Array.from({length:100},(_,index)=>index+101));
  expect(new Set(questions.map(question=>question.section)).size).toBe(7);
  for(const question of questions){
   expect(question.ja.trim()).not.toBe('');
   expect(question.en.trim()).not.toBe('');
   expect(question.samples).toHaveLength(3);
   for(const sample of question.samples){expect(sample.ja.trim()).not.toBe('');expect(sample.en.trim()).not.toBe('');}
  }
 });
 it('shows free audio practice without requiring an account',()=>{
  const data=emptyData();
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,demo:false,identity:null} as any}><MemoryRouter><InterviewPractice/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('100 questions');
  expect(html).toContain('Listen');
  expect(html).toContain('Speak answer');
  expect(html).toContain('Interviewer reply');
  expect(html).toContain(questions[0].ja);
 });
});
