import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect,vi,beforeEach,afterEach } from 'vitest';
import { emptyData,addDays,today } from '../src/domain';
import { lessonContentPlan,lessonQuizzes,lessonHomework } from '../src/lesson-content';
import { weekGroups,nextWeekNumber } from '../src/weekly-learning';
import { resourceSectionKey } from '../src/section-resources';
import { lessonCopyPlan } from '../src/lesson-copy';
import { studentExistsOn,attendanceMemberOn,registrationDayFromProfile } from '../src/student-lifecycle';
import { studentDeletion } from '../src/registration-approval';
import { prepareMonthlyFees } from '../src/fee-discounts';
import { attendanceChanges } from '../src/attendance-reasons';
import { personalWeekDates } from '../src/personal-week-dates';
import { planMonday,weeklyTaskPlanId } from '../src/daily-learning-plan';
import { PersonalDayWork } from '../src/PersonalDayWork';
import { AppContext } from '../src/store';
import { LessonActivityPicker } from '../src/LessonActivityPicker';

beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-18T08:00:00Z'));});
afterEach(()=>vi.useRealTimers());

function fixture(){
 const data=emptyData();data.courses=[{id:'al',title:'AL Squad',access:'free',active:true,published:true}];
 data.batches=[{id:'m',courseId:'al',name:'Theory',access:'paid',monthlyFee:5000,active:true,learningLayout:'monthly'},{id:'other',courseId:'al',active:true}];
 data.students=[{id:'s',fullName:'Learner',active:true,registeredOn:'2026-12-10'}];data.enrollments=[{id:'e',studentId:'s',courseId:'al',batchId:'m',status:'active',joinedOn:'2026-12-10'}];
 data.courseAccess=[{id:'g',studentId:'s',courseId:'al',active:true}];
 data.lessons=[{id:'l',courseId:'al',batchId:'m',title:'Grammar',module:'Grammar',notes:'Notes',recordingUrl:'',resourceUrl:'',visibility:'members',published:true,lessonMonth:'2026-12',weekNumber:1,quizState:'linked',quizId:'q1',quizIds:['q1','q2'],homeworkIds:['hw']}];
 data.assignments=['q1','q2','hw'].map(id=>({id,courseId:'al',batchId:'m',lessonId:'',kind:id==='hw'?'assignment':'form',title:id,instructions:'Answer the questions',worksheetUrl:'',maxMark:10,published:true,releaseAt:0,deadlineAt:0,dueDate:'',formQuestions:[{id:'q',label:'Read 山',type:'short',required:true}]}));return data;
}

describe('lesson packages with several activities',()=>{
 it('saves several quizzes and homework without overwriting attempts or existing activities',()=>{
  const data=fixture(),before=structuredClone(data),changes=lessonContentPlan(data,data.lessons[0]);
  expect(changes).toHaveLength(1);expect(changes[0].row.quizIds).toEqual(['q1','q2']);expect(changes[0].row.homeworkIds).toEqual(['hw']);expect(data).toEqual(before);
  expect(lessonQuizzes(data,data.lessons[0],'s').map(q=>q.id)).toEqual(['q1','q2']);expect(lessonHomework(data,data.lessons[0],'s').map(q=>q.id)).toEqual(['hw']);
 });
 it('rejects another module, course-shared multi-module loopholes, duplicate IDs and unpublished student activities',()=>{
  const data=fixture(),lesson=data.lessons[0];data.assignments[1].batchId='other';expect(()=>lessonContentPlan(data,lesson)).toThrow('same course');
  data.assignments[1].batchId='m';data.assignments[1].published=false;expect(lessonQuizzes(data,lesson,'s')).toHaveLength(1);
  expect(()=>lessonContentPlan(data,{...lesson,quizIds:['q1','q1']})).toThrow('different activities');
  data.assignments[0]={...data.assignments[0],batchId:'',audience:'batches',batchIds:['m']};
  expect(()=>lessonContentPlan(data,{...lesson,batchId:'',quizIds:['q1'],homeworkIds:[]})).toThrow('same course');
  expect(lessonQuizzes(data,lesson,'unassigned')).toEqual([]);
 });
 it('creates homework in the same save and copies every linked activity to new IDs',()=>{
  const data=fixture(),hw={...data.assignments[2],id:'new-hw'};
  expect(lessonContentPlan(data,{...data.lessons[0],homeworkIds:['hw','new-hw']},undefined,undefined,hw).map(c=>c.table)).toEqual(['assignments','lessons']);
  let id=0;const copies=lessonCopyPlan(data.lessons[0],data,null,[{courseId:'al',batchId:'other'}],()=> 'copy-lesson',()=> 'copy-'+(++id));
  const lesson=copies.find(c=>c.table==='lessons')!.row;
  expect(lesson.quizIds).toHaveLength(2);expect(lesson.homeworkIds).toHaveLength(1);expect(lesson.quizIds).not.toContain('q1');expect(lesson.published).toBe(false);expect(copies.filter(c=>c.table==='assignments')).toHaveLength(3);
 });
 it('offers searchable checkboxes and omits activities from another module',()=>{
  const data=fixture();data.assignments.push({...data.assignments[0],id:'private',batchId:'other',title:'Other module secret'});
  const html=renderToStaticMarkup(<LessonActivityPicker data={data} lesson={data.lessons[0]} kind="quiz" selected={['q1','q2']} onChange={()=>{}}/>);
  expect(html).toContain('Search lesson quiz');expect(html.match(/checked=""/g)).toHaveLength(2);expect(html).not.toContain('Other module secret');
 });
});

describe('admin-classified month and week structure',()=>{
 it('keeps repeated week numbers separate by month and increments within the chosen month',()=>{
  const data=fixture(),dec=data.lessons[0],nov={...dec,id:'nov',lessonMonth:'2026-11',weekNumber:4};data.lessons.push(nov,{...nov,id:'nov-one',weekNumber:1},{...dec,id:'unassigned',lessonMonth:'',weekNumber:8});
  expect(weekGroups(data.lessons)).toHaveLength(4);expect(resourceSectionKey(dec)).not.toBe(resourceSectionKey({...nov,weekNumber:1}));
  expect(nextWeekNumber(data,'al','m','2026-12')).toBe(2);expect(nextWeekNumber(data,'al','m','2026-11')).toBe(5);expect(weekGroups(data.lessons)[0].month).toBe('2026-12');
 });
 it('does not invent a month for older lessons and validates month input',()=>{
  const data=fixture();expect(weekGroups([{...data.lessons[0],lessonMonth:''}])[0].key).toBe('Week:1');expect(()=>lessonContentPlan(data,{...data.lessons[0],lessonMonth:'2026-13'})).toThrow('valid lesson month');
 });
});

describe('dated student registration and deletion',()=>{
 it('excludes pre-registration attendance and billing but retains saved history on deletion',()=>{
  const data=fixture(),student=data.students[0],module=data.batches[0];expect(studentExistsOn(student,'2026-12-09')).toBe(false);expect(studentExistsOn(student,'2026-12-10')).toBe(true);
  expect(attendanceChanges(data,[student],'m','2026-12-09',{},{})).toEqual([]);expect(prepareMonthlyFees(data,'2026-11')).toEqual([]);expect(prepareMonthlyFees(data,'2026-12')).toHaveLength(1);
  data.attendance=[{id:'old',studentId:'s',batchId:'m',date:'2026-12-12',status:'Present'}];const changes=studentDeletion(data,'s');
  expect(changes.some(c=>['payments','feeMonths','attendance'].includes(c.table))).toBe(false);for(const {table,row} of changes)data[table]=[...data[table].filter(r=>r.id!==row.id),row];
  expect(data.students[0].deletedOn).toBe(today());expect(attendanceMemberOn(data,data.students[0],module,'2026-12-12')).toBe(true);expect(attendanceMemberOn(data,data.students[0],module,today())).toBe(false);expect(prepareMonthlyFees(data,'2027-01')).toEqual([]);
 });
 it('uses the registration day in Sri Lanka, with an exclusive deletion boundary',()=>{
  expect(registrationDayFromProfile({id:'u',registeredAt:'2026-12-09T20:00:00Z'})).toBe('2026-12-10');
  const student={id:'s',registeredOn:'2026-12-10',deleted:true,deletedOn:'2026-12-18'};expect(studentExistsOn(student,'2026-12-17')).toBe(true);expect(studentExistsOn(student,'2026-12-18')).toBe(false);
 });
});

describe('personal weekly timetable',()=>{
 it('uses an edited plan before the teacher guide, including future and completed tasks',()=>{
  const data=fixture(),week=planMonday(today());data.students[0].registeredOn='2026-01-01';
  data.personalSchedules=[{id:'p',uid:'u',courseId:'al',batchId:'m',week,taskDates:{'assignment:q1':week,'assignment:q2':addDays(week,6)},updatedAt:'2026-12-18T10:00:00Z'}];
  data.studyPlans=[{id:weeklyTaskPlanId('al','m',week),kind:'weekly-tasks',published:true,taskDates:{'assignment:q1':addDays(week,1),'assignment:hw':week}}];
  data.taskProgress=[{id:'done',uid:'u',taskId:'assignment:q1',batchId:'m',complete:true}];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid:'u',teacher:false},studentId:'s'} as any}><MemoryRouter><PersonalDayWork batchId="m"/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('My weekly learning timetable');expect(html).toContain('1 / 2 activities complete');expect(html).toContain('Complete q1');expect(html).toContain('Complete q2');expect(html).not.toContain('Complete hw');expect(html.match(/scope="row"/g)).toHaveLength(7);
 });
 it('prefers a newer offline edit and rejects unrelated cached weeks',()=>{
  expect(personalWeekDates({taskDates:{q:'2026-12-14'},updatedAt:'2026-12-17T00:00:00Z'},undefined,{week:'2026-12-14',taskDates:{q:'2026-12-15'},updatedAt:'2026-12-18T00:00:00Z'},'2026-12-14')).toEqual({q:'2026-12-15'});
  expect(personalWeekDates(undefined,{published:true,taskDates:{q:'2026-12-16'}},{week:'2026-12-07',taskDates:{q:'2026-12-07'}},'2026-12-14')).toEqual({q:'2026-12-16'});
 });
});
