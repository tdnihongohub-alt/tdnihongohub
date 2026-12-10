import React from 'react';
import { describe,expect,it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Students } from '../src/Administration';
import { PublicLayout } from '../src/Public';
import { currentCourseMember,currentModuleMember } from '../src/student-roster';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'al',title:'AL Squad',access:'free',active:true,published:true}];
 data.batches=[{id:'culture',courseId:'al',name:'Culture',access:'free',active:true},{id:'paper',courseId:'al',name:'Paper class',access:'paid',active:true},{id:'old',courseId:'al',name:'Old module',active:false}];
 data.students=[{id:'paper-student',fullName:'Paper Learner',active:true},{id:'follower',fullName:'Course Follower',active:true},{id:'outsider',fullName:'Outside Learner',active:true},{id:'paused',fullName:'Paused Learner',active:true}];
 data.enrollments=[{id:'paper-assignment',studentId:'paper-student',courseId:'al',batchId:'paper',status:'active'}];
 data.courseAccess=[{id:'follower-course',studentId:'follower',courseId:'al',active:true},{id:'paused-course',studentId:'paused',courseId:'al',active:false}];
 return data;
}

describe('student module roster',()=>{
 it('counts current module members, not everyone who can read a public free module',()=>{
  const data=fixture();
  expect(currentCourseMember(data,'paper-student','al')).toBe(true);
  expect(currentCourseMember(data,'follower','al')).toBe(true);
  expect(currentCourseMember(data,'paused','al')).toBe(false);
  data.studentLinks=[{id:'paused-account',studentId:'paused'}];
  data.savedCourses=[{id:'paused-save',uid:'paused-account',courseId:'al'}];
  expect(currentCourseMember(data,'paused','al')).toBe(false);
  expect(currentModuleMember(data,'paper-student',data.batches[1])).toBe(true);
  expect(currentModuleMember(data,'follower',data.batches[1])).toBe(false);
  expect(currentModuleMember(data,'outsider',data.batches[0])).toBe(false);
  expect(currentModuleMember(data,'follower',data.batches[0])).toBe(true);
 });
 it('opens the module filter from a roster link and shows only current students',()=>{
  const data=fixture();
  const context={data,identity:{uid:'teacher',teacher:true,verified:true},demo:true,notify:()=>{}} as any;
  const html=renderToStaticMarkup(<AppContext.Provider value={context}><MemoryRouter initialEntries={['/teacher/students?batch=paper']}><Students/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('aria-label="Filter module"');
  expect(html).toContain('Paper class</option>');
  expect(html).not.toContain('Old module</option>');
  expect(html).toContain('1 student with current access');
  expect(html).toContain('Paper Learner');
  expect(html).not.toContain('Course Follower');
  expect(html).not.toContain('Outside Learner');
 });
 it('labels the public header button simply Sign in',()=>{
  const data=fixture();
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,identity:null,demo:false} as any}><MemoryRouter><PublicLayout><main/></PublicLayout></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('class="button primary header-login" href="/login"');
  expect(html).toContain('>Sign in<svg');
  expect(html).not.toContain('Paid class login');
 });
});
