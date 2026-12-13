import React from 'react';
import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {AppContext} from '../src/store';
import {emptyData} from '../src/domain';
import {Syllabus} from '../src/Syllabus';
describe('Grammar syllabus view',()=>{
 const render=(courseId:string,teacher:boolean)=>renderToStaticMarkup(<AppContext.Provider value={{data:emptyData(),studentId:'',identity:teacher?{teacher:true}:null} as any}><MemoryRouter><Syllabus courseId={courseId} lessons={[]} teacher={teacher} batchId="" onCreate={()=>{}} onEdit={()=>{}} onQuiz={()=>{}} onFlashcards={()=>{}}/></MemoryRouter></AppContext.Provider>);
 it('shows both supplied outlines when the live lesson list is unavailable',()=>{
  const n4=render('squad-n4',false),n5=render('squad-n5',false);
  expect(n4.match(/class="syllabus-topic"/g)).toHaveLength(132);expect(n5.match(/class="syllabus-topic"/g)).toHaveLength(84);
  expect(n4).toContain('whether or not');expect(n5).toContain('object marker');
  expect(n4).not.toContain('Arrange order');expect(n5).not.toContain('Add syllabus topic');
 });
 it('offers arrangement only to the teacher and leaves other course syllabuses blank',()=>{
  expect(render('squad-n4',true)).toContain('Arrange order');
  expect(render('al',true)).not.toContain('class="syllabus-topic"');
 });
});
