import React from 'react';
import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import {WeeklyClass} from '../src/WeeklyClass';
import {AppContext} from '../src/store';
import {emptyData,type Data} from '../src/domain';
function render(teacher=false,uid='u',paidLocked=false,prepare?:(data:Data)=>void,view='table'){
 const data=emptyData();data.courses=[{id:'al',title:'A/L',active:true,published:true,access:'free'}];data.batches=[{id:'module',name:'This class',courseId:'al',active:true,access:'paid'}];data.students=[{id:'s',active:true}];data.enrollments=paidLocked?[]:[{id:'s_module',studentId:'s',batchId:'module',courseId:'al',status:'active'}];data.courseAccess=[{id:'access',studentId:'s',courseId:'al',active:true}];
 data.lessons=[{id:'lesson',title:'First lesson',courseId:'al',batchId:'module',module:'Grammar',weekNumber:1,notes:'Read this',published:true,tutes:[{id:'pdf',title:'Worksheet',url:'https://example.com/file.pdf'}]},{id:'other',courseId:'al',batchId:'private',title:'Another class secret',published:true}];
 data.taskProgress=[{id:'tick',uid:'u',batchId:'module',taskId:'notes:lesson',complete:true}];
 data.assignments=[{id:'q',courseId:'al',batchId:'module',lessonId:'lesson',kind:'form',title:'Related quiz',published:true,releaseAt:0},{id:'draft',courseId:'al',batchId:'module',lessonId:'lesson',kind:'form',title:'Teacher draft',published:false}];
 prepare?.(data);
 return renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid,teacher,verified:true},studentId:'s',notify:()=>{},batch:async()=>{}} as any}><MemoryRouter initialEntries={['/student/course/al?batch=module&lessonView='+view]}><Routes><Route path="/student/course/:id" element={<WeeklyClass teacher={teacher}/>}/></Routes></MemoryRouter></AppContext.Provider>);
}
describe('Lessons and materials table',()=>{
 it.each(['table','grouped'])('shows homework once inside the lesson materials in %s view, with a deadline and completion tick',view=>{
  const html=render(false,'u',false,data=>{
   data.assignments.push({id:'hw',courseId:'al',batchId:'module',lessonId:'lesson',kind:'assignment',title:'Week one homework',published:true,releaseAt:0,dueDate:'2026-12-22'});
   data.assignments.push({id:'private-hw',courseId:'al',batchId:'private',lessonId:'lesson',kind:'assignment',title:'Other module homework',published:true,releaseAt:0});
   data.assignments.push({id:'draft-hw',courseId:'al',batchId:'module',lessonId:'lesson',kind:'assignment',title:'Draft homework secret',published:false});
  },view);
  expect(html).toContain('Complete Week one homework');expect(html).toContain('22 Dec 2026');expect(html).not.toContain('Other module homework');expect(html).not.toContain('Draft homework secret');
  expect(html.match(/<strong>Week one homework<\/strong>/g)).toHaveLength(1);
  if(view==='table'){
   const resourceCell=html.slice(html.indexOf('class="lesson-table-resources"')).split('</td>')[0];expect(resourceCell).toContain('Week one homework');expect(resourceCell).toContain('Open homework');
  }else expect(html).toContain('Assignment / homework');
 });
 it('opens the selected table view with individual resource ticks and related published quizzes',()=>{
  const html=render();expect(html).toContain('aria-label="Lessons and materials table"');expect(html).toContain('Complete all materials: First lesson');expect(html).toContain('Complete Notes · First lesson');expect(html).toContain('Complete Worksheet');expect(html).toContain('1 / 2');expect(html).toContain('Related quiz');expect(html).not.toContain('Teacher draft');expect(html).not.toContain('Another class secret');expect(html).toContain('Complete Related quiz');
  expect(html).toContain('>Grouped</button>');
 });
 it('keeps completion personal and gives teachers selection boxes instead',()=>{
  expect(render(false,'another')).toContain('0 / 2');
  const html=render(true);expect(html).toContain('Select lesson: First lesson');expect(html).not.toContain('Complete all materials: First lesson');expect(html).toContain('Edit / add materials');expect(html).toContain('Teacher draft');
 });
 it('keeps the paid module locked before rendering the table',()=>{
  const html=render(false,'u',true);expect(html).toContain('PAID MODULE · TEACHER ASSIGNED');expect(html).not.toContain('Lessons and materials table');expect(html).not.toContain('First lesson');
 });
 it('merges a week into one row with all its resources, unique quizzes and combined progress',()=>{
  const html=render(false,'u',false,data=>{
   data.lessons.push(...[
    {id:'anchor',title:'New Year topic',weekTitle:'Culture festivals',quizId:'new-year-quiz'},
    {id:'video',title:'New Year recording',recordingUrl:'https://youtu.be/abcdefghijk'},
    {id:'note',title:'New Year notes',notes:'Notes for New Year'},
   ].map(row=>({...row,courseId:'al',batchId:'module',weekNumber:2,published:true})));
   data.taskProgress.push({id:'new-year-tick',uid:'u',batchId:'module',taskId:'notes:note',complete:true});
   data.assignments.push({id:'new-year-quiz',title:'New Year quiz',courseId:'al',batchId:'module',lessonId:'video',kind:'form',published:true,releaseAt:0});
  });
  expect(html.match(/data-section="Week:2"/g)).toHaveLength(1);
  const row=html.slice(html.indexOf('data-section="Week:2"')).split('</tr>')[0];
  for(const title of ['New Year topic','New Year recording','New Year notes'])expect(row).toContain(title);
  expect(row).toContain('Complete all materials: Week 2');expect(row).toContain('aria-checked="mixed"');expect(row).toContain('1 / 2');
  expect(row.match(/>New Year quiz</g)).toHaveLength(1);expect(row).not.toContain('Materials coming soon');
 });
 it('keeps weeks and categories separate even when their numbers match',()=>{
  const html=render(false,'u',false,data=>{
   data.lessons.push({id:'category',courseId:'al',batchId:'module',title:'Separate category',sectionType:'category',weekNumber:1,published:true,notes:'Category notes'});
  });
  expect(html).toContain('data-section="Week:1"');expect(html).toContain('data-section="Category:1"');
  const row=html.slice(html.indexOf('data-section="Week:1"')).split('</tr>')[0];
  expect(row).not.toContain('Separate category');
 });
});
