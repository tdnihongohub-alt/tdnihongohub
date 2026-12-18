import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect } from 'vitest';
import { AttendanceHistoryTable,AttendanceMarkTable } from '../src/AttendanceTable';

const students=[{id:'s',fullName:'Learner'},{id:'other',fullName:'Other learner'}];
const records=[{id:'a',studentId:'s',date:'2026-12-01',status:'Present'},{id:'b',studentId:'s',date:'2026-12-08',status:'Absent',absenceReason:'Family appointment'},{id:'c',studentId:'other',date:'2026-12-08',status:'Late'},{id:'old',studentId:'s',date:'2026-11-01',status:'Absent',absenceReason:'Earlier month'}];
describe('attendance tables',()=>{
 it('shows one student per row and each saved class date as a column for the selected month',()=>{
  const html=renderToStaticMarkup(<AttendanceHistoryTable students={students} records={records} initialMonth="2026-12"/>);
  expect(html).toContain('Monthly attendance');expect(html).toContain('1 Dec 2026');expect(html).toContain('8 Dec 2026');expect(html).not.toContain('1 Nov 2026');
  expect(html).toContain('Family appointment');expect(html).not.toContain('Earlier month');expect(html).toContain('50%');expect(html).toContain('100%');expect(html).toContain('Not marked');
  expect(html.match(/scope="row"/g)).toHaveLength(2);
 });
 it('keeps attendance history for former students and shows an honest empty state',()=>{
  const html=renderToStaticMarkup(<AttendanceHistoryTable students={[]} records={records} initialMonth="2026-12"/>);expect(html).toContain('Family appointment');expect(html).toContain('>s</strong>');
  const empty=renderToStaticMarkup(<AttendanceHistoryTable students={students} records={records} initialMonth="2027-01"/>);expect(empty).toContain('No attendance has been recorded');expect(empty).not.toContain('<table');
 });
 it('keeps editable absence reasons in the same row and marks unsaved overrides correctly',()=>{
  const html=renderToStaticMarkup(<AttendanceMarkTable students={students} records={records} date="2026-12-08" marks={{other:'Present'}} reasons={{s:'Updated reason'}} onMark={()=>{}} onReason={()=>{}}/>);
  expect(html).toContain('Reason for absence: Learner');expect(html).toContain('Updated reason');expect(html).not.toContain('Family appointment');expect(html).toContain('aria-label="Other learner: Present" aria-pressed="true"');
 });
});
