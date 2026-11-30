import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { deletionBlocker } from '../src/course-module-deletion';
import { teachingModules } from '../src/weekly-learning';

describe('inactive courses and module deletion',()=>{
 it('keeps inactive courses and modules out of the teacher teaching workspace',()=>{
  const data=emptyData();
  data.courses=[{id:'active-course',title:'Active course',active:true},{id:'inactive-course',title:'Inactive course',active:false},{id:'empty-course',title:'Empty course',active:true}];
  data.batches=[{id:'active-module',courseId:'active-course',name:'Active module',active:true},{id:'inactive-module',courseId:'active-course',name:'Inactive module',active:false}];
  expect(teachingModules(data,'','',true).map(item=>item.title)).toEqual(['Active module','Empty course']);
 });
 it('allows deletion only when a course or module has no linked teaching or student record',()=>{
  const data=emptyData();data.courses=[{id:'course',title:'Course'}];data.batches=[{id:'module',courseId:'course',name:'Module'}];
  expect(deletionBlocker(data,'batches',{id:'module'})).toBe('');
  data.lessons=[{id:'lesson',courseId:'course',batchId:'module'}];
  expect(deletionBlocker(data,'batches',{id:'module'})).toContain('lessons');
  expect(deletionBlocker(data,'courses',{id:'course'})).toContain('modules');
  expect(deletionBlocker(data,'lessons',{id:'lesson'})).toContain('Only courses and modules');
 });
});
