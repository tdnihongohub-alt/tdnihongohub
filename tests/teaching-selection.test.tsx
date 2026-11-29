import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { Editor,Form } from '../src/ui';
import { Reminders } from '../src/Reminders';
import { changeFormField,teachingSelectionFields,teachingSelectionInitial,validateTeachingSelection } from '../src/teaching-selection';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'al27',title:'2027 A/L'},{id:'al28',title:'2028 A/L'}];
 data.batches=[{id:'grammar27',courseId:'al27',name:'Grammar'},{id:'culture27',courseId:'al27',name:'Culture'},{id:'grammar28',courseId:'al28',name:'Grammar'}];
 data.lessons=[{id:'l27',courseId:'al27',batchId:'grammar27',title:'2027 particles',published:true},{id:'culture',courseId:'al27',batchId:'culture27',title:'Japan geography'},{id:'l28',courseId:'al28',batchId:'grammar28',title:'2028 particles'},{id:'shared',courseId:'al27',batchId:'',title:'Shared reference'}];
 return data;
}
describe('dependent teaching selections',()=>{
 it('shows only the chosen course’s modules and chosen module’s lessons',()=>{
  const data=fixture(),fields=teachingSelectionFields(data),values={courseId:'al27',batchId:'grammar27',lessonId:''};
  expect(fields[1].choices!(values).map(o=>o.value)).toEqual(['','culture27','grammar27']);
  expect(fields[2].choices!(values).map(o=>o.value)).toEqual(['','l27','shared']);
  expect(fields[1].choices!({courseId:''})).toHaveLength(1);
  expect(fields[1].disabled!({courseId:''})).toBe(true);
  expect(fields[2].disabled!({courseId:''})).toBe(true);
 });
 it('clears dependent choices when switching a course or module without changing other task fields',()=>{
  const fields=teachingSelectionFields(fixture()),values={courseId:'al27',batchId:'grammar27',lessonId:'l27',title:'Prepare lesson',dueDate:'2026-12-01',done:true};
  expect(changeFormField(fields,values,'courseId','al28')).toEqual({...values,courseId:'al28',batchId:'',lessonId:''});
  expect(changeFormField(fields,values,'batchId','culture27')).toEqual({...values,batchId:'culture27',lessonId:''});
  expect(changeFormField(fields,values,'courseId','al27')).toBe(values);
  expect(values.lessonId).toBe('l27');
 });
 it('opens existing task links without requiring a data migration or changing their content',()=>{
  const data=fixture(),row={id:'old',title:'Keep this task',batchId:'grammar27',lessonId:'l27',dueDate:'2026-12-01',done:true,teacherExtra:'keep'};
  const before=structuredClone(row),initial=teachingSelectionInitial(data,row);
  expect(initial).toEqual({...row,courseId:'al27'});expect(row).toEqual(before);
  const context={data,save:async()=>{},notify:()=>{}} as any;
  const html=renderToStaticMarkup(<AppContext.Provider value={context}><Editor table="tasks" row={row} onClose={()=>{}}/></AppContext.Provider>);
  expect(html.indexOf('>Course</span>')).toBeLessThan(html.indexOf('>Module</span>'));
  expect(html.indexOf('>Module</span>')).toBeLessThan(html.indexOf('>Lesson</span>'));
  for(const id of ['al27','grammar27','l27'])expect(html).toContain('value="'+id+'" selected=""');
  expect(html).not.toContain('value="grammar28"');expect(html).not.toContain('2028 particles');expect(html).not.toContain('Japan geography');
  expect(html).toContain('Keep this task');
 });
 it('allows unlinked preparation tasks and shared lessons while rejecting mismatched links',()=>{
  const data=fixture();
  expect(()=>validateTeachingSelection(data,{courseId:'',batchId:'',lessonId:''})).not.toThrow();
  expect(()=>validateTeachingSelection(data,{courseId:'al27',batchId:'grammar27',lessonId:'shared'})).not.toThrow();
  expect(()=>validateTeachingSelection(data,{courseId:'al27',batchId:'grammar28',lessonId:''})).toThrow('module in the selected course');
  expect(()=>validateTeachingSelection(data,{courseId:'al27',batchId:'grammar27',lessonId:'culture'})).toThrow('lesson in the selected course and module');
 });
 it('uses the dependent selects in reminder messages and disables them until a course is chosen',()=>{
  const data=fixture(),context={data,notify:()=>{}} as any;
  const html=renderToStaticMarkup(<AppContext.Provider value={context}><Reminders/></AppContext.Provider>);
  expect(html).toContain('aria-label="Reminder course"');
  expect(html).toContain('aria-label="Reminder module" disabled=""');
  expect(html).toContain('aria-label="Reminder lesson" disabled=""');
  expect(html).not.toContain('Choose a batch');expect(html).not.toContain('value="grammar27"');
  const form=renderToStaticMarkup(<Form fields={teachingSelectionFields(data)} initial={{courseId:'al28',batchId:'grammar28',lessonId:'l28'}} onSave={async()=>{}} onCancel={()=>{}}/>);
  expect(form).toContain('2028 particles');expect(form).not.toContain('2027 particles');
 });
});
