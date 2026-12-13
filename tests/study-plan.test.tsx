import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { newStudyPlan,remainingStudyTargets,studySchedule,studyWeek,studyMetrics,validateStudyPlan,studyMonday,studyProgressId,studyDayDone } from '../src/study-plan';
import { studyPlanSetup } from '../src/study-plan-setup';
import { studyExamParts } from '../src/study-practice-exams';
import { emptyData,validate } from '../src/domain';
import { AppContext } from '../src/store';
import { StudyPlanner } from '../src/StudyPlanner';
import { InteractiveForm } from '../src/InteractiveForm';
const base=()=>newStudyPlan({id:'plan',courseId:'course',batchId:'module',level:'N4',examDate:'2027-07-04',startDate:'2026-12-14',targets:{kanji:200,vocabulary:500,grammar:60,lessons:30},covered:{kanji:20,vocabulary:40,grammar:10,lessons:3}});
describe('module study planning',()=>{
 it('distributes every remaining item exactly once, with no rounded-up extra work',()=>{
  const plan=base(),rows=studySchedule(plan),remaining=remainingStudyTargets(plan);
  for(const metric of studyMetrics){expect(rows.reduce((sum,row)=>sum+row.targets[metric],0)).toBe(remaining[metric]);expect(rows.at(-1)!.ranges[metric][1]).toBe(plan.targets[metric]);}
  expect(rows.every(row=>new Date(row.date+'T12:00Z').getUTCDay()!==0)).toBe(true);
  expect(rows.every(row=>row.date<'2027-06-13')).toBe(true);
 });
 it('keeps the planned entries stable when navigating weeks',()=>{
  const plan=base();const original=studySchedule(plan).find(row=>row.date==='2026-12-15')!;
  expect(studyWeek(plan,'2026-12-15').find(row=>row.date===original.date)?.targets).toEqual(original.targets);
  expect(studyMonday('2027-01-03')).toBe('2026-12-28');
  const revision=studyWeek(plan,'2027-06-14');expect(revision.filter(row=>!row.rest).every(row=>row.revision)).toBe(true);
 });
 it('does not assign work before the start date or on the exam day',()=>{
  const plan=base();expect(studyWeek(plan,'2026-12-07').every(row=>row.rest)).toBe(true);
  expect(studyWeek(plan,'2027-07-04').find(row=>row.date===plan.examDate)?.rest).toBe(true);
 });
 it('handles small syllabuses, leap days and short study windows',()=>{
  const plan={...base(),startDate:'2028-02-28',examDate:'2028-03-04',revisionDays:0,targets:{kanji:2,vocabulary:0,grammar:0,lessons:0},covered:{kanji:0,vocabulary:0,grammar:0,lessons:0}};
  validateStudyPlan(plan);const rows=studySchedule(plan);
  expect(rows.some(row=>row.date==='2028-02-29')).toBe(true);expect(rows.reduce((sum,row)=>sum+row.targets.kanji,0)).toBe(2);
 });
 it('rejects invalid or impossible schedules',()=>{
  expect(()=>validateStudyPlan({...base(),studyDays:[]})).toThrow();
  expect(()=>validateStudyPlan({...base(),examDate:'2026-12-14'})).toThrow();
  expect(()=>validateStudyPlan({...base(),covered:{...base().covered,kanji:201}})).toThrow();
  expect(()=>validateStudyPlan({...base(),studyDays:[7]})).toThrow();
 });
 it('keeps completion receipts separate by student, sitting and date',()=>{
  const row={id:'u_p_2027-01-01',uid:'u',planId:'p',date:'2027-01-01',completed:['kanji']};
  expect(studyProgressId('u','p','2027-01-01')).toBe(row.id);
  expect(studyDayDone([row],'u','p','2027-01-01','kanji')).toBe(true);
  expect(studyDayDone([row],'v','p','2027-01-01','kanji')).toBe(false);
  expect(studyDayDone([row],'u','december','2027-01-01','kanji')).toBe(false);
 });
 it('prepares four distinct modules with drafts, without replacing existing records',()=>{
  const data=emptyData();data.courses=[{id:'squad-n4',active:true},{id:'squad-n5',active:true}];
  const changes=studyPlanSetup(data);
  expect(changes.filter(row=>row.table==='batches')).toHaveLength(4);
  expect(changes.filter(row=>row.table==='studyPlans')).toHaveLength(4);
  expect(changes.filter(row=>row.table==='assignments')).toHaveLength(32);
  for(const change of changes){validate(change.table,change.row);data[change.table].push(change.row);}
  expect(studyPlanSetup(data)).toHaveLength(0);
  expect(data.studyPlans.every(row=>!row.published)).toBe(true);
 });
 it('creates working 1 + 1 + 10 + 10 practice sections with explanations',()=>{
  for(const level of ['N4','N5'] as const)for(const variant of [0,1] as const){
   const parts=studyExamParts({...base(),level},variant,'2027-01-02');
   expect(parts.map(row=>row.formQuestions.length)).toEqual([1,1,10,10]);
   for(const part of parts){validate('assignments',{...part,published:true});expect(part.formQuestions.every((question:any)=>question.explanation&&Number.isInteger(question.correctOption))).toBe(true);}
   expect(parts[0].formQuestions[0].audioText).toBeTruthy();expect(parts[1].passage).toBeTruthy();
  }
 });
 it('hides the listening transcript while a learner answers',()=>{
  const question=studyExamParts(base(),0,'2027-01-02')[0].formQuestions[0];
  const html=renderToStaticMarkup(<InteractiveForm questions={[question]} answers={{}} onChange={()=>{}} onSubmit={()=>{}} busy={false}/>);
  expect(html).toContain('Listen in Japanese');expect(html).not.toContain(question.audioText);
 });
 it('keeps draft plans hidden from students and exposes the teacher editor',()=>{
  const data=emptyData();data.courses=[{id:'course',active:true,access:'free',published:true,title:'Course'}];data.batches=[{id:'module',courseId:'course',active:true,name:'Module',access:'free',monthlyFee:0}];data.studyPlans=[base()];
  for(const teacher of [true,false]){
   const html=renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid:'u',teacher},studentId:''} as any}><MemoryRouter><StudyPlanner teacher={teacher}/></MemoryRouter></AppContext.Provider>);
   expect(html.includes('Edit syllabus &amp; goals')).toBe(teacher);
   expect(html.includes('TEACHER DRAFT')).toBe(teacher);
  }
 });
});
