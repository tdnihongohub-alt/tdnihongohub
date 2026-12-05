import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect,vi,afterEach } from 'vitest';
import { calendarExams,examCalendarRecord,nextJlptDate,upcomingExams } from '../src/exam-calendar';
import { ExamCountdowns } from '../src/ExamCountdown';
import { ExamCalendarEditor } from '../src/ExamCalendar';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';

afterEach(()=>vi.useRealTimers());
describe('exam calendar management',()=>{
 const courses=[{id:'al',title:'A/L 2027',examDate:'2027-08-31',examQuote:'Keep going.',active:true}];
 it('keeps exam day, then rolls to the next first Sunday in July or December',()=>{
  expect(nextJlptDate('2026-12-05')).toBe('2026-12-06');
  expect(nextJlptDate('2026-12-06')).toBe('2026-12-06');
  expect(nextJlptDate('2026-12-07')).toBe('2027-07-04');
  expect(nextJlptDate('2027-07-05')).toBe('2027-12-05');
  expect(nextJlptDate('2027-12-06')).toBe('2028-07-02');
 });
 it('adds custom exams, edits course cards independently and preserves other settings',()=>{
  const previous={id:'examCalendar',note:'keep',entries:[]};
  const before=structuredClone(courses);
  const row=examCalendarRecord(previous,{id:'course-al',sourceCourseId:'al',title:'A/L goal',schedule:'fixed',examDate:'2027-09-01',examQuote:'毎日、一歩。',published:true});
  const withNew=examCalendarRecord(row,{id:'nat',title:'NAT test',schedule:'fixed',examDate:'2027-02-14',published:true});
  expect(withNew.note).toBe('keep');
  expect(upcomingExams(withNew,courses,'2026-12-05').map(e=>e.title)).toEqual(['JLPT · Next exam','NAT test','A/L goal']);
  expect(courses).toEqual(before);
  expect(previous.entries).toEqual([]);
 });
 it('keeps deleted defaults and course cards removed and excludes hidden or past exams',()=>{
  let row=examCalendarRecord(undefined,{id:'jlpt-next',deleted:true});
  row=examCalendarRecord(row,{id:'course-al',sourceCourseId:'al',deleted:true});
  row=examCalendarRecord(row,{id:'hidden',title:'Hidden',schedule:'fixed',examDate:'2027-01-01',published:false});
  row=examCalendarRecord(row,{id:'past',title:'Past',schedule:'fixed',examDate:'2026-01-01',published:true});
  expect(upcomingExams(row,courses,'2026-12-05')).toEqual([]);
  expect(upcomingExams(row,courses,'2028-01-01')).toEqual([]);
 });
 it('distinguishes confirmed dates from future calculated dates and supports a fixed override',()=>{
  expect(upcomingExams(undefined,[],'2026-12-05')[0].expected).toBe(false);
  expect(upcomingExams(undefined,[],'2026-12-07')[0]).toMatchObject({examDate:'2027-07-04',expected:true});
  const row=examCalendarRecord(undefined,{id:'jlpt-next',title:'JLPT',schedule:'fixed',examDate:'2027-07-04',published:true});
  expect(upcomingExams(row,[],'2026-12-07')[0].expected).toBe(false);
 });
 it('does not leak course countdown overrides outside the selected courses',()=>{
  const row=examCalendarRecord(undefined,{id:'course-al',sourceCourseId:'al',title:'A/L goal',schedule:'fixed',examDate:'2027-09-01',published:true});
  expect(calendarExams(row,[]).map(e=>e.id)).toEqual(['jlpt-next']);
  expect(calendarExams(row,[{...courses[0],active:false}]).map(e=>e.id)).toEqual(['jlpt-next']);
 });
 it('rejects impossible dates, empty titles and excessive quotes',()=>{
  const base={id:'test',title:'Exam',schedule:'fixed',examDate:'2027-02-28'};
  expect(()=>examCalendarRecord(undefined,{...base,examDate:'2027-02-30'})).toThrow('valid exam date');
  expect(()=>examCalendarRecord(undefined,{...base,title:' '})).toThrow('title');
  expect(()=>examCalendarRecord(undefined,{...base,examQuote:'a'.repeat(281)})).toThrow('280');
 });
 it('shows the next JLPT alongside course cards and restricts the editor to teachers',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-05T10:00:00+05:30'));
  const data=emptyData();data.courses=courses;
  const render=(element:React.ReactNode,teacher=false)=>renderToStaticMarkup(<AppContext.Provider value={{data,demo:true,identity:{teacher}} as any}>{element}</AppContext.Provider>);
  const html=render(<ExamCountdowns courses={courses}/>);
  expect(html).toContain('JLPT · Next exam');expect(html).toContain('6 Dec 2026');expect(html).toContain('1 day left');expect(html).toContain('A/L 2027');
  expect(render(<ExamCalendarEditor/>)).toBe('');
  const editor=render(<ExamCalendarEditor/>,true);
  expect(editor).toContain('Add exam');expect(editor).toContain('Edit');expect(editor).toContain('Delete');expect(editor).toContain('A/L 2027');
 });
});
