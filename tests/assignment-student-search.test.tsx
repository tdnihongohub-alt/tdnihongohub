import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,expect,it } from 'vitest';
import { AssignModuleStudent,assignableModuleStudents } from '../src/AssignModuleStudent';
import { emptyData,today,addDays } from '../src/domain';
import { AppContext } from '../src/store';

function fixture(){
 const data=emptyData(),module={id:'paid',courseId:'al',name:'July Squad',active:true,access:'paid'};
 data.courses=[{id:'al',active:true,published:true,access:'free'}];data.batches=[module];
 data.students=[{id:'new',fullName:'New learner',phone:'0771234567',email:'new@example.test',active:true,registeredOn:today()}];return {data,module};
}
describe('student search in the exact paid-module assignment window',()=>{
 it('always shows search, even with one student, and a records refresh button',()=>{
  const {data,module}=fixture();
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,refresh:async()=>{},enroll:async()=>{},notify:()=>{}} as any}><AssignModuleStudent module={module} onClose={()=>{}}/></AppContext.Provider>);
  expect(html).toContain('Search students for paid module');expect(html).toContain('Search name, student ID, phone or email');expect(html).toContain('Refresh student list');expect(html).toContain('New learner · new');
 });
 it('uses current records, excludes deleted, future and assigned students and includes new registrations',()=>{
  const {data,module}=fixture();data.students.push({id:'deleted',fullName:'Deleted',active:true,deleted:true},{id:'inactive',active:false},{id:'future',active:true,registeredOn:addDays(today(),1)},{id:'assigned',active:true});
  data.enrollments=[{id:'e',studentId:'assigned',courseId:'al',batchId:'paid',status:'active'}];expect(assignableModuleStudents(data,module).map(s=>s.id)).toEqual(['new']);
  data.students.push({id:'latest',fullName:'Latest learner',active:true,registeredOn:today()});expect(assignableModuleStudents(data,module).map(s=>s.id)).toEqual(['latest','new']);
  data.students[0].deleted=true;expect(assignableModuleStudents(data,module).map(s=>s.id)).toEqual(['latest']);
 });
});
