import React from 'react';
import { describe,expect,it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { InterviewPractice } from '../src/InterviewPractice';
import questions from '../src/interview-questions.json';
import visaQuestions from '../src/student-visa-interview-questions.json';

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
  expect(html).toContain('200 questions');
  expect(html).toContain('Listen');
  expect(html).not.toContain('Speak answer');
  expect(html).not.toContain('Interviewer reply');
  expect(html).not.toContain('interview-answer"');
  expect(html).not.toContain('Admin Japanese voice');
  expect(html).toContain(questions[0].ja);
 });
 it('includes every student visa question, answer pattern, and speaking challenge',()=>{
  expect(visaQuestions).toHaveLength(100);
  expect(visaQuestions.map(question=>question.id)).toEqual(Array.from({length:100},(_,index)=>index+1));
  expect(new Set(visaQuestions.map(question=>question.section)).size).toBe(10);
  for(const question of visaQuestions){
   expect(question.ja.trim()).not.toBe('');
   expect(question.samples).toHaveLength(3);
   expect(question.samples.every(sample=>sample.ja.trim())).toBe(true);
   expect(question.yourTurn.trim()).not.toBe('');
   expect(question.challenge.trim()).not.toBe('');
  }
 });
 it('opens the student visa mode from its own public link',()=>{
  const data=emptyData();
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,demo:false,identity:null} as any}><MemoryRouter initialEntries={['/interview?type=student']}><InterviewPractice/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Student visa interview');
  expect(html).toContain(visaQuestions[0].ja);
  expect(html).toContain(visaQuestions[0].challenge);
  expect(html).not.toContain(questions[0].en);
 });
});
