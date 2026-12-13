import React from 'react';
import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import {WeeklyClass} from '../src/WeeklyClass';
import {AppContext} from '../src/store';
import {emptyData} from '../src/domain';
function render(teacher=false,uid='u',paidLocked=false){
 const data=emptyData();data.courses=[{id:'al',title:'A/L',active:true,published:true,access:'free'}];data.batches=[{id:'module',name:'This class',courseId:'al',active:true,access:'paid'}];data.students=[{id:'s',active:true}];data.enrollments=paidLocked?[]:[{id:'s_module',studentId:'s',batchId:'module',courseId:'al',status:'active'}];data.courseAccess=[{id:'access',studentId:'s',courseId:'al',active:true}];
 data.lessons=[{id:'lesson',title:'First lesson',courseId:'al',batchId:'module',module:'Grammar',weekNumber:1,notes:'Read this',published:true,tutes:[{id:'pdf',title:'Worksheet',url:'https://example.com/file.pdf'}]},{id:'other',courseId:'al',batchId:'private',title:'Another class secret',published:true}];
 data.taskProgress=[{id:'tick',uid:'u',batchId:'module',taskId:'notes:lesson',complete:true}];
 data.assignments=[{id:'q',courseId:'al',batchId:'module',lessonId:'lesson',kind:'form',title:'Related quiz',published:true,releaseAt:0},{id:'draft',courseId:'al',batchId:'module',lessonId:'lesson',kind:'form',title:'Teacher draft',published:false}];
 return renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid,teacher,verified:true},studentId:'s',notify:()=>{},batch:async()=>{}} as any}><MemoryRouter initialEntries={['/student/course/al?batch=module']}><Routes><Route path="/student/course/:id" element={<WeeklyClass teacher={teacher}/>}/></Routes></MemoryRouter></AppContext.Provider>);
}
describe('Lessons and materials table',()=>{
 it('opens as a table with individual resource ticks and related published quizzes',()=>{
  const html=render();expect(html).toContain('aria-label="Lessons and materials table"');expect(html).toContain('Complete all materials: First lesson');expect(html).toContain('Complete Notes · First lesson');expect(html).toContain('Complete Worksheet');expect(html).toContain('1 / 2');expect(html).toContain('Related quiz');expect(html).not.toContain('Teacher draft');expect(html).not.toContain('Another class secret');expect(html).not.toContain('Complete Related quiz');
  expect(html).toContain('>Grouped</button>');
 });
 it('keeps completion personal and gives teachers selection boxes instead',()=>{
  expect(render(false,'another')).toContain('0 / 2');
  const html=render(true);expect(html).toContain('Select lesson: First lesson');expect(html).not.toContain('Complete all materials: First lesson');expect(html).toContain('Edit / add materials');expect(html).toContain('Teacher draft');
 });
 it('keeps the paid module locked before rendering the table',()=>{
  const html=render(false,'u',true);expect(html).toContain('PAID MODULE · TEACHER ASSIGNED');expect(html).not.toContain('Lessons and materials table');expect(html).not.toContain('First lesson');
 });
});
