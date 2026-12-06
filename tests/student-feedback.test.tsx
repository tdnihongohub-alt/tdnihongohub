import React from 'react';
import { describe,expect,it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { StudentFeedback,StudentFeedbackEditor } from '../src/StudentFeedback';
import { studentFeedback,validateStudentFeedback,feedbackPage } from '../src/student-feedback';

describe('public student feedback',()=>{
 it('makes every published quote reachable beyond the former six-entry limit and clamps a removed page',()=>{
  const entries=Array.from({length:11},(_,i)=>validateStudentFeedback({name:'Learner '+i,quote:'Review '+i,published:i!==4},String(i)));
  expect(feedbackPage(entries).total).toBe(10);
  const all=Array.from({length:feedbackPage(entries).pages},(_,page)=>feedbackPage(entries,page).entries).flat();
  expect(all.map(entry=>entry.id)).toEqual(entries.filter(entry=>entry.published).map(entry=>entry.id));
  expect(feedbackPage(entries,99).entries.at(-1)?.id).toBe('10');
  expect(feedbackPage(entries.slice(0,2),3).page).toBe(0);expect(feedbackPage([],3).entries).toEqual([]);
 });
 it('shows only approved quotes and keeps student records separate',()=>{
  const data=emptyData();data.settings.push({id:'studentFeedback',entries:[validateStudentFeedback({name:'Maya',course:'N4',quote:'I practise every day.',published:true},'a'),validateStudentFeedback({name:'Private',quote:'Do not display',published:false},'b')]});
  const context={data,demo:true,identity:{teacher:false}} as any;
  const html=renderToStaticMarkup(<AppContext.Provider value={context}><StudentFeedback/></AppContext.Provider>);
  expect(html).toContain('Maya');expect(html).toContain('I practise every day.');expect(html).not.toContain('Do not display');
  expect(studentFeedback(data.settings[0])).toHaveLength(2);
 });
 it('provides add, edit and remove controls only to the teacher',()=>{
  const data=emptyData();data.settings.push({id:'studentFeedback',entries:[validateStudentFeedback({name:'Maya',quote:'Helpful lessons.'},'a')]});
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,identity:{teacher:true}} as any}><StudentFeedbackEditor/></AppContext.Provider>);
  expect(html).toContain('Add feedback');expect(html).toContain('Edit feedback from Maya');expect(html).toContain('Delete feedback from Maya');
 });
 it('rejects empty or oversized public quotes',()=>{
  expect(()=>validateStudentFeedback({name:'Maya',quote:' '},'x')).toThrow('Add feedback');
  expect(()=>validateStudentFeedback({name:'',quote:'Great'},'x')).toThrow('display name');
  expect(validateStudentFeedback({name:'Maya',quote:'x'.repeat(2000)},'x').quote).toHaveLength(2000);
  expect(()=>validateStudentFeedback({name:'Maya',quote:'x'.repeat(2001)},'x')).toThrow('2,000');
 });
});
