import React from 'react';
import { describe,expect,it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { ModuleCards } from '../src/TeachingModules';

function studentCards(studentId:string,accountId:string,lessonComplete=true){
 const data=emptyData();
 data.courses=[{id:'al',title:'AL Squad',category:'A/L',access:'free',published:true,active:true}];
 data.batches=[{id:'paper',courseId:'al',name:'Paper class',access:'paid',active:true}];
 data.students=[{id:'first',fullName:'First Student',active:true},{id:'second',fullName:'Second Student',active:true}];
 data.studentLinks=[{id:'first-account',studentId:'first'},{id:'second-account',studentId:'second'}];
 data.enrollments=[{id:'first-paper',studentId:'first',batchId:'paper',courseId:'al',status:'active'},{id:'second-paper',studentId:'second',batchId:'paper',courseId:'al',status:'active'}];
 data.lessons=[{id:'lesson',courseId:'al',batchId:'paper',title:'Paper lesson',published:true,notes:'Study notes'}];
 data.taskProgress=lessonComplete?[{id:'first-tick',uid:'first-account',batchId:'paper',taskId:'notes:lesson',complete:true}]:[];
 data.attendance=[{id:'first-attendance',studentId:'first',batchId:'paper',date:'2026-12-01',status:'Present'},{id:'second-attendance',studentId:'second',batchId:'paper',date:'2026-12-01',status:'Absent'}];
 const context={data,identity:{uid:accountId,teacher:false,verified:true},studentId,notify:()=>{}} as any;
 return renderToStaticMarkup(<AppContext.Provider value={context}><MemoryRouter><ModuleCards courseId="al"/></MemoryRouter></AppContext.Provider>);
}

describe('personal module trophy',()=>{
 it('shows each enrolled student their own current status and score',()=>{
  const first=studentCards('first','first-account');
  const second=studentCards('second','second-account');
  expect(first).toContain('Current module status: A · Excellent');
  expect(first).toContain('100% performance');
  expect(first).toContain('lucide-trophy');
  expect(second).toContain('Current module status: I · Repeat &amp; retry');
  expect(second).toContain('0% performance');
  expect(second).not.toContain('Current module status: A · Excellent');
 });
 it('does not show a private status for a student without access to the paid module',()=>{
  const outsider=studentCards('outsider','outsider-account');
  expect(outsider).toContain('View paid option');
  expect(outsider).not.toContain('YOUR CURRENT STATUS');
 });
 it('highlights an S result while retaining the personal percentage and next badge',()=>{
  const html=studentCards('first','first-account',false);
  expect(html).toContain('module-status-S');
  expect(html).toContain('module-status-grade">S</span>');
  expect(html).toContain('50% performance · 5 points to C');
 });
});
