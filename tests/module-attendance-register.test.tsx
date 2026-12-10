import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,expect,it } from 'vitest';
import { ModuleAttendanceRegister } from '../src/ModuleAttendanceRegister';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';

describe('attendance inside a module',()=>{
 it('lists only students with access to the chosen paid module',()=>{
  const data=emptyData();
  const module={id:'theory',courseId:'al',name:'Theory',active:true,access:'paid'};
  data.courses=[{id:'al',title:'A/L',active:true}];data.batches=[module];
  data.students=[{id:'s',fullName:'Assigned learner',active:true},{id:'other',fullName:'Other learner',active:true}];
  data.courseAccess=[{id:'grant',studentId:'s',courseId:'al',active:true}];
  data.enrollments=[{id:'enrol',studentId:'s',courseId:'al',batchId:'theory',status:'active'}];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,batch:async()=>{},notify:()=>{}} as any}><ModuleAttendanceRegister module={module}/></AppContext.Provider>);
  expect(html).toContain('Assigned learner');expect(html).not.toContain('Other learner');expect(html).toContain('Save module attendance');
 });
 it('does not list unassigned visitors in a free module',()=>{
  const data=emptyData();
  const module={id:'culture',courseId:'al',name:'Culture',active:true,access:'free'};
  data.courses=[{id:'al',title:'A/L',active:true}];data.batches=[module];
  data.students=[{id:'s',fullName:'Enrolled learner',active:true},{id:'other',fullName:'Unassigned visitor',active:true}];
  data.courseAccess=[{id:'grant',studentId:'s',courseId:'al',active:true}];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,batch:async()=>{},notify:()=>{}} as any}><ModuleAttendanceRegister module={module}/></AppContext.Provider>);
  expect(html).toContain('Enrolled learner');expect(html).not.toContain('Unassigned visitor');
 });
});
