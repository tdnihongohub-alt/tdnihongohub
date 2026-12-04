import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { RetireCourseModule } from '../src/RetireCourseModule';

function render(table:'courses'|'batches'){
 const data=emptyData();
 data.courses=[{id:'old-course',title:'2027 A/L',active:true},{id:'new-course',title:'2028 A/L',active:true}];
 data.batches=[{id:'old-module',name:'Grammar',courseId:'old-course',active:true},{id:'same-course-module',name:'Reading',courseId:'old-course',active:true},{id:'new-module',name:'Kanji',courseId:'new-course',active:true}];
 data.students=[{id:'student',active:true}];
 data.enrollments=[{id:'enrolled',studentId:'student',courseId:'old-course',batchId:'old-module',status:'active'}];
 const source=table==='courses'?data.courses[0]:data.batches[0];
 const context={data,batch:async()=>{},notify:()=>{}} as any;
 return renderToStaticMarkup(<AppContext.Provider value={context}><RetireCourseModule table={table} source={source} onClose={()=>{}}/></AppContext.Provider>);
}

describe('module removal destination',()=>{
 it('asks for a destination course before showing its modules',()=>{
  const html=render('batches');
  expect(html).toContain('Destination course *');
  expect(html).toContain('2027 A/L');
  expect(html).toContain('2028 A/L');
  expect(html).toContain('New module *');
  expect(html).toContain('Choose a course first');
  expect(html).not.toContain('>Kanji</option>');
  expect(html).toContain('Reassign &amp; remove');
 });
 it('keeps course removal as a direct course choice',()=>{
  const html=render('courses');
  expect(html).toContain('New course *');
  expect(html).toContain('2028 A/L');
  expect(html).not.toContain('Destination course *');
 });
});
