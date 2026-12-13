import React from 'react';
import {describe,it,expect,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {emptyData} from '../src/domain';
import {AppContext} from '../src/store';
import {Syllabus} from '../src/Syllabus';
import {changedSyllabus,restoreSyllabus,syllabusConfig,syllabusConfigId,visibleSyllabus,parseSyllabusImport,importedSyllabusRows} from '../src/syllabus-management';
import {syllabusPersonalKey,readSyllabusPersonal} from '../src/syllabus-personal';
describe('Editable and replaceable syllabuses',()=>{
 it('clears the built-in outline without deleting teaching content and allows a fresh topic',()=>{
  const old={id:'old',courseId:'squad-n4',batchId:'july',title:'Teacher topic',inSyllabus:true,notes:'Keep private notes',recordingUrl:'https://youtu.be/abcdefghijk'};
  const config=syllabusConfig([],'squad-n4','july');const original=visibleSyllabus([old],'squad-n4',config);expect(original).toHaveLength(133);
  const cleared=changedSyllabus(config,original.map(row=>row.id),'Fresh July syllabus',true);
  expect(visibleSyllabus([old],'squad-n4',cleared)).toEqual([]);expect(cleared.useBuiltIn).toBe(false);expect(old.notes).toBe('Keep private notes');
  const fresh={...old,id:'new',title:'My new topic'};expect(visibleSyllabus([old,fresh],'squad-n4',cleared).map(row=>row.id)).toEqual(['new']);
  expect(visibleSyllabus([old],'squad-n4',{id:config.id,...cleared.previous})).toHaveLength(133);
  const restored=restoreSyllabus(cleared,[fresh]);expect(visibleSyllabus([old,fresh],'squad-n4',restored)).toHaveLength(133);expect(visibleSyllabus([old,fresh],'squad-n4',restored).some(row=>row.id==='new')).toBe(false);
  expect(syllabusConfigId('squad-n4','july')).not.toBe(syllabusConfigId('squad-n4','december'));
 });
 it('removes a single built-in topic without regenerating it',()=>{
  const config=syllabusConfig([],'squad-n5'),rows=visibleSyllabus([],'squad-n5',config);
  const next=changedSyllabus(config,[rows[0].id]);const result=visibleSyllabus([],'squad-n5',next);
  expect(result).toHaveLength(83);expect(result.some(row=>row.id===rows[0].id)).toBe(false);
 });
 it('previews duplicates and imports draft or published topics only with explicit choices',()=>{
  const topics=parseSyllabusImport('間\tあいだ\tඅතරතුර\tduring\n間\tあいだ\tඅතරතුර\tduring',[]);
  expect(topics.map(row=>row.duplicate)).toEqual([false,true]);
  expect(()=>importedSyllabusRows(topics,'course','module',[],()=>'',false)).toThrow(/explicit confirmation/);
  let index=0;const rows=importedSyllabusRows(topics,'course','module',[],()=>`topic-${++index}`,true,true);
  expect(rows).toHaveLength(2);expect(rows.every(row=>row.batchId==='module'&&row.inSyllabus&&row.published)).toBe(true);
  expect(importedSyllabusRows(topics.slice(0,1),'course','module',[],()=> 'draft')[0].published).toBe(false);
  expect(()=>parseSyllabusImport('\t\tmissing title',[])).toThrow();expect(()=>parseSyllabusImport('x'.repeat(201),[])).toThrow();
 });
 it('shows cleared syllabuses as empty and keeps management controls teacher-only',()=>{
  const data=emptyData();data.settings=[{id:syllabusConfigId('squad-n4','july'),name:'My new syllabus',useBuiltIn:false,hiddenIds:[]}];
  const render=(teacher:boolean)=>renderToStaticMarkup(<AppContext.Provider value={{data,studentId:'',identity:teacher?{uid:'teacher',teacher:true}:null} as any}><MemoryRouter><Syllabus lessons={[]} teacher={teacher} courseId="squad-n4" batchId="july" onCreate={()=>{}} onEdit={()=>{}} onQuiz={()=>{}} onFlashcards={()=>{}}/></MemoryRouter></AppContext.Provider>);
  const teacher=render(true);expect(teacher).toContain('My new syllabus');expect(teacher).toContain('New syllabus');expect(teacher).toContain('Clear syllabus');expect(teacher).not.toContain('class="syllabus-topic"');
  const student=render(false);expect(student).not.toContain('Clear syllabus');expect(student).toContain('Saved topics');expect(student).not.toContain('class="syllabus-topic"');
 });
 it('keeps saved topic lists separate by person and module',()=>{
  const a=syllabusPersonalKey('a','course','july'),b=syllabusPersonalKey('b','course','july'),december=syllabusPersonalKey('a','course','december');
  expect(new Set([a,b,december]).size).toBe(3);
  vi.stubGlobal('localStorage',{getItem:(key:string)=>key===a?JSON.stringify({saved:['topic',3],last:'topic'}):null});
  try{expect(readSyllabusPersonal(a)).toEqual({saved:['topic'],last:'topic'});expect(readSyllabusPersonal(b)).toEqual({saved:[],last:''});}finally{vi.unstubAllGlobals();}
 });
});
