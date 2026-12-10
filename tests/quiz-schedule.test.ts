import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { parseSriLanka } from '../src/assignment-scheduling';
import { practiceSlots } from '../src/practice-schedule';
import { quizScheduleEntries } from '../src/quiz-schedule';

describe('quiz release timetable',()=>{
 it('shows recurring preparation and direct published quizzes once each',()=>{
  const data=emptyData();
  data.courses=[{id:'al',title:'A/L',published:true,active:true}];
  data.batches=[{id:'theory',courseId:'al',name:'Theory',active:true,access:'paid'}];
  data.students=[{id:'s',active:true}];
  data.courseAccess=[{id:'grant',studentId:'s',courseId:'al',active:true}];
  data.enrollments=[{id:'enrol',studentId:'s',courseId:'al',batchId:'theory',status:'active'}];
  data.practiceSeries=[{id:'series',courseId:'al',batchId:'theory',title:'Kanji practice',kind:'form',frequency:'once',startDate:'2026-12-10',endDate:'2026-12-10',time:'08:00',active:true}];
  data.assignments=[{id:'direct',courseId:'al',batchId:'theory',title:'Direct quiz',kind:'form',published:true,releaseAt:parseSriLanka('2026-12-10T09:00')},{id:'draft',courseId:'al',batchId:'theory',title:'Draft quiz',kind:'form',published:false,releaseAt:parseSriLanka('2026-12-10T10:00')}];
  const slots=practiceSlots(data.practiceSeries,data.assignments,'2026-12-10','2026-12-10');
  const opts={from:'2026-12-10',to:'2026-12-10',courseId:'al',batchId:'theory',student:false,studentId:'s',now:parseSriLanka('2026-12-10T12:00')};
  expect(quizScheduleEntries(data,slots,opts).map(row=>[row.title,row.status])).toEqual([['Kanji practice','Questions needed'],['Direct quiz','Published'],['Draft quiz','Draft']]);
  expect(quizScheduleEntries(data,slots,{...opts,student:true}).map(row=>row.title)).toEqual(['Direct quiz']);
  data.assignments.push({id:slots[0].id,courseId:'al',batchId:'theory',title:'Kanji quiz',kind:'form',published:true,releaseAt:parseSriLanka('2026-12-10T08:00')});
  const prepared=practiceSlots(data.practiceSeries,data.assignments,'2026-12-10','2026-12-10');
  expect(quizScheduleEntries(data,prepared,opts).filter(row=>row.id===prepared[0].id)).toHaveLength(1);
 });
});
