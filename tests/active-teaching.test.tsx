import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import { activeCourses,activeModules } from '../src/active-teaching';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { Students,Attendance } from '../src/Administration';
import { TeacherRecords } from '../src/Teacher';
import { teachingSelectionFields } from '../src/teaching-selection';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'live',title:'Current course',active:true},{id:'off',title:'Deactivated course',active:false},{id:'gone',title:'Deleted course',active:true,deleted:true},{id:'retired',title:'Retired course',retiredAt:'2026-12-01'}];
 data.batches=[{id:'ok',name:'Current module',courseId:'live',active:true},{id:'off-module',name:'Deactivated module',courseId:'live',active:false},{id:'gone-module',name:'Deleted module',courseId:'live',deleted:true},{id:'off-parent',name:'Module in deactivated course',courseId:'off',active:true}];
 return data;
}
function render(element:React.ReactNode,path='/teacher/students'){
 const data=fixture(),context={data,demo:true,identity:{teacher:true,uid:'t',verified:true},notify:()=>{}} as any;
 return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><AppContext.Provider value={context}>{element}</AppContext.Provider></MemoryRouter>);
}
describe('active teaching selectors',()=>{
 it('excludes deactivated, deleted and retired records and modules in unavailable courses',()=>{
  const data=fixture(),before=structuredClone(data);
  expect(activeCourses(data).map(row=>row.id)).toEqual(['live']);
  expect(activeModules(data).map(row=>row.id)).toEqual(['ok']);
  expect(data).toEqual(before);
 });
 it('keeps removed courses out of the student filter shown in the screenshot',()=>{
  const html=render(<Students/>);
  expect(html).toContain('Current course</option>');
  for(const title of ['Deactivated course','Deleted course','Retired course'])expect(html).not.toContain(title+'</option>');
 });
 it('uses active courses and modules for attendance and teaching-task selectors',()=>{
  const html=render(<Attendance/>);
  expect(html).toContain('Current module</option>');
  expect(html).not.toContain('Deactivated course</option>');expect(html).not.toContain('Deactivated module</option>');
  const fields=teachingSelectionFields(fixture());
  expect(fields[0].options?.map(row=>row.value)).toEqual(['','live']);
  expect(fields[1].choices!({courseId:'live'}).map(row=>row.value)).toEqual(['','ok']);
 });
 it('hides archived courses in lesson filters but retains inactive courses in course management',()=>{
  expect(render(<TeacherRecords/>,'/teacher/lessons')).not.toContain('Deactivated course</option>');
  const management=render(<TeacherRecords/>,'/teacher/classes');
  expect(management).toContain('Deactivated course</option>');
  expect(management).not.toContain('Deleted course</option>');
 });
});
