import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter,Routes,Route } from 'react-router-dom';
import { describe,expect,it } from 'vitest';
import { alGrammarEdition,alGrammarSyllabusRows,alTheoryGroups,alTheorySteps,alTextbookSections,isAlGrammarModule } from '../src/al-grammar-plan';
import { changedSyllabus,restoreSyllabus,syllabusConfig,visibleSyllabus } from '../src/syllabus-management';
import { defaultSyllabusColumns,syllabusCell,syllabusGridChange } from '../src/syllabus-columns';
import { defaultSyllabusSort,sortSyllabusRows } from '../src/syllabus-sorting';
import { emptyData,type Row } from '../src/domain';
import { AppContext } from '../src/store';
import { WeeklyClass } from '../src/WeeklyClass';
import { SyllabusRowEditor } from '../src/SyllabusColumns';

const module:Row={id:'theory-one',courseId:'al',name:'2027 AL Theory (Group 1)',active:true,access:'paid'};
describe('teacher-supplied A/L theory and textbook syllabus',()=>{
 it('covers every numbered textbook section plus the three additional sections',()=>{
  expect(alTextbookSections).toHaveLength(86);expect(new Set(alTextbookSections.map(s=>s.reference)).size).toBe(86);
  for(let chapter=1;chapter<=20;chapter++)expect(alTextbookSections.filter(s=>s.reference.startsWith(chapter+'-'))).toHaveLength([3,6,12].includes(chapter)?5:4);
  expect(alTextbookSections.slice(-3).map(s=>s.title)).toEqual(['けいごへん','しえきけい','しえきうけみけい']);
 });
 it('preserves all 20 theory groups and repeated textbook references in their teaching sequence',()=>{
  expect(alTheoryGroups.map(group=>group.number)).toEqual(Array.from({length:20},(_,index)=>index+1));
  expect(alTheoryGroups[0].steps.map(s=>s.reference)).toEqual(['1-2','5-1','3-1','4-4']);
  expect(alTheorySteps.filter(s=>s.reference==='11-3').map(s=>s.group)).toEqual([5,17]);
  expect(alTheorySteps.filter(s=>s.reference==='17-2').map(s=>s.group)).toEqual([12,20]);
  expect(alTheorySteps.filter(s=>s.reference==='18-4').map(s=>s.group)).toEqual([18,20]);
  expect(alTheoryGroups[8].steps).toHaveLength(2);expect(alTheoryGroups[7].steps).toHaveLength(12);
  const refs=new Set([...alTextbookSections.map(s=>s.reference),'transitive']);expect(alTheorySteps.every(s=>refs.has(s.reference))).toBe(true);
 });
 it('creates independent module outlines without inventing recordings, quizzes or completed coverage',()=>{
  const rows=alGrammarSyllabusRows(module);expect(rows).toHaveLength(87);expect(new Set(rows.map(row=>row.id)).size).toBe(87);
  expect(rows.every(row=>row.batchId===module.id&&row.visibility==='members'&&!row.notes&&!row.recordingUrl&&!row.quizId&&!row.syllabusQuizIds&&row.title.length<=200&&row.syllabusMeaningEnglish.length<=500)).toBe(true);
  expect(rows.every(row=>Object.values(row.syllabusCells).every(value=>typeof value==='string'&&value.length<=200))).toBe(true);
  const second=alGrammarSyllabusRows({...module,id:'theory-two'});expect(second.some(row=>rows.some(first=>first.id===row.id))).toBe(false);
  const unplaced=rows.find(row=>row.alTextbookReference==='1-1')!;expect(syllabusCell(unplaced,'custom-order',{id:'config'})).toBe('');
 });
 it('sorts the same topics in theory order or textbook order, retaining revisited references',()=>{
  const rows=alGrammarSyllabusRows(module),config={id:'config',columns:defaultSyllabusColumns};
  const theory=sortSyllabusRows(rows,rows,config,{...defaultSyllabusSort,column:'custom-order'});expect(theory.slice(0,4).map(row=>row.alTextbookReference)).toEqual(['1-2','5-1','3-1','4-4']);
  const book=sortSyllabusRows(rows,rows,config,{...defaultSyllabusSort,column:'custom-textbook'});expect(book.slice(0,5).map(row=>row.alTextbookReference)).toEqual(['1-1','1-2','1-3','1-4','2-1']);expect(book.slice(-4).map(row=>row.alTextbookReference)).toEqual(['keigo','causative','causative-passive','transitive']);
  const revisited=rows.find(row=>row.alTextbookReference==='11-3')!;expect(revisited.syllabusCells['custom-class']).toContain('05.');expect(revisited.syllabusCells['custom-class']).toContain('17.');
 });
 it('keeps teacher edits and allows a row to be removed, or the entire plan to be cleared and restored',()=>{
  const config=syllabusConfig([],'al',module.id),rows=visibleSyllabus([],'al',config,module),edited={...rows[0],title:'Teacher revision',recordingUrl:'https://youtu.be/abcdefghijk'};
  const next=visibleSyllabus([edited],'al',config,module);expect(next).toHaveLength(87);expect(next.find(row=>row.id===edited.id)?.recordingUrl).toBe(edited.recordingUrl);
  const hidden=changedSyllabus(config,[edited.id]);expect(visibleSyllabus([edited],'al',hidden,module).some(row=>row.id===edited.id)).toBe(false);
  const clear=changedSyllabus(config,rows.map(row=>row.id),'My fresh syllabus',true);expect(visibleSyllabus([edited],'al',clear,module)).toEqual([]);expect(visibleSyllabus([edited],'al',restoreSyllabus(clear,[]),module)).toHaveLength(87);
 });
 it('allows custom cell edits, including intentional blanks, and preloads the supplied values in the row editor',()=>{
  const topic=alGrammarSyllabusRows(module).find(row=>row.alTextbookReference==='1-2')!,config={id:'config'};
  const html=renderToStaticMarkup(<SyllabusRowEditor config={config} topic={topic} onSave={async()=>{}} onClose={()=>{}}/>);expect(html).toContain('value="1-2"');expect(html).toContain('Nouns &amp; Copula');
  const changed=syllabusGridChange(config,[topic.id],{'custom-order':''});expect(syllabusCell(topic,'custom-order',changed)).toBe('');expect(syllabusCell(topic,'custom-textbook',changed)).toBe('1-2');
 });
 it('adds the supplied plan only to active A/L theory and textbook modules',()=>{
  expect(isAlGrammarModule(module)).toBe(true);expect(isAlGrammarModule({...module,name:'AL TextBook Lessons',access:'free'})).toBe(true);
  for(const change of [{courseId:'squad-n4'},{name:'2027 AL Paper'},{name:'Kanji - Thursday'},{active:false}])expect(isAlGrammarModule({...module,...change})).toBe(false);
  expect(visibleSyllabus([],'squad-n4',{id:'other',useBuiltIn:false},module)).toEqual([]);
 });
});

describe('A/L syllabus visibility and access',()=>{
 function render(assigned:boolean,teacher=false){
  const data=emptyData();data.courses=[{id:'al',title:'AL Squad',access:'free',active:true,published:true}];data.batches=[module];data.students=[{id:'s',active:true}];
  data.courseAccess=[{id:'grant',studentId:'s',courseId:'al',active:true}];if(assigned)data.enrollments=[{id:'member',studentId:'s',batchId:module.id,courseId:'al',status:'active'}];
  return renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid:'u',teacher,verified:true},studentId:'s',notify:()=>{},batch:async()=>{}} as any}><MemoryRouter initialEntries={['/student/course/al?batch='+module.id+'&tab=syllabus']}><Routes><Route path="/student/course/:id" element={<WeeklyClass teacher={teacher}/>}/></Routes></MemoryRouter></AppContext.Provider>);
 }
 it('shows both order presets and all topics to an assigned student, with the complete teaching guide',()=>{
  const html=render(true);expect(html).toContain('Theory class order');expect(html).toContain('Textbook lesson order');expect(html).toContain('86 supplied textbook sections');expect(html).toContain('View the 20 theory teaching groups');expect(html.match(/class="syllabus-topic"/g)).toHaveLength(87);expect(html).not.toContain('Edit syllabus row');
 });
 it('retains the paid-module lock and gives teachers editable rows without generating false resources',()=>{
  expect(render(false)).not.toContain('Theory class &amp; textbook lesson order');expect(render(false)).toContain('PAID MODULE');
  const teacher=render(false,true);expect(teacher).toContain('Edit syllabus row');expect(teacher).toContain('no theory position');expect(teacher).not.toContain('iframe');
 });
});
