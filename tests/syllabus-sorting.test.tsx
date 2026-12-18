import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach,describe,expect,it,vi } from 'vitest';
import { emptyData,type Row } from '../src/domain';
import { defaultSyllabusColumns } from '../src/syllabus-columns';
import { checkedSyllabusSort,defaultSyllabusSort,readSyllabusSort,sortSyllabusRows,syllabusSortKey,type SyllabusSort } from '../src/syllabus-sorting';
import { syllabusConfigId } from '../src/syllabus-management';
import { Syllabus } from '../src/Syllabus';
import { AppContext } from '../src/store';

afterEach(()=>vi.unstubAllGlobals());
const topics:Row[]=[{id:'ten',title:'Topic 10',syllabusReading:'やま',syllabusMeaning:'කන්ද'},{id:'two',title:'Topic 2',syllabusReading:'いぬ',syllabusMeaningEnglish:'Dog'},{id:'one',title:'Topic 1',syllabusReading:'あめ'},{id:'empty',title:'',syllabusReading:''}];
const config:Row={id:'config',cells:{ten:{'custom-textbook':'Book 2','custom-order':'10'},two:{'custom-textbook':'Book 2','custom-order':'2'},one:{'custom-textbook':'Book 1','custom-order':'-1.5'}},statuses:{ten:'done',two:'progress'}};
const sorted=(column:string,direction:'asc'|'desc'='asc',extra:Partial<SyllabusSort>={})=>sortSyllabusRows(topics,topics,config,{...defaultSyllabusSort,column,direction,...extra}).map(row=>row.id);

describe('sorting syllabus columns',()=>{
 it('sorts topic numbers naturally and leaves blank cells last in either direction',()=>{
  expect(sorted('topic')).toEqual(['one','two','ten','empty']);expect(sorted('topic','desc')).toEqual(['ten','two','one','empty']);
 });
 it('sorts hiragana and displayed meanings, including English fallback',()=>{
  expect(sorted('reading')).toEqual(['one','two','ten','empty']);
  expect(new Set(sorted('meaning').slice(0,2))).toEqual(new Set(['ten','two']));expect(sorted('meaning').slice(2)).toEqual(['one','empty']);
 });
 it('sorts custom numeric cells including negatives, and breaks ties with a second column',()=>{
  expect(sorted('custom-order')).toEqual(['one','two','ten','empty']);expect(sorted('custom-order','desc')).toEqual(['ten','two','one','empty']);
  expect(sorted('custom-textbook','asc',{thenColumn:'custom-order',thenDirection:'asc'})).toEqual(['one','two','ten','empty']);
  expect(sorted('custom-textbook','asc',{thenColumn:'custom-order',thenDirection:'desc'})).toEqual(['one','ten','two','empty']);
 });
 it('orders coverage by teaching progress and returns ties to the saved teaching order',()=>{
  expect(sorted('status')).toEqual(['one','empty','two','ten']);expect(sorted('status','desc')).toEqual(['ten','two','one','empty']);
  expect(sorted('__teaching__')).toEqual(topics.map(row=>row.id));expect(sorted('number','desc')).toEqual(topics.map(row=>row.id).reverse());
  const source=structuredClone(topics),settings=structuredClone(config);sorted('topic');expect(topics).toEqual(source);expect(config).toEqual(settings);
 });
 it('sorts filtered rows without changing their original teaching numbers or mutating the saved sequence',()=>{
  expect(sortSyllabusRows([topics[1],topics[0]],topics,config,{...defaultSyllabusSort,column:'number'}).map(row=>row.id)).toEqual(['ten','two']);
 });
 it('ignores hidden, removed and action columns and keeps view settings separate by person and module',()=>{
  const columns=defaultSyllabusColumns.map(column=>({...column,visible:column.id!=='meaning'}));
  expect(checkedSyllabusSort({column:'meaning',direction:'desc'},columns)).toEqual(defaultSyllabusSort);
  expect(checkedSyllabusSort({column:'lesson',thenColumn:'topic'},columns)).toEqual(defaultSyllabusSort);
  expect(checkedSyllabusSort({column:'topic',thenColumn:'topic'},columns).thenColumn).toBe('');
  expect(new Set([syllabusSortKey('teacher','al','july'),syllabusSortKey('student','al','july'),syllabusSortKey('teacher','al','december')]).size).toBe(3);
  vi.stubGlobal('localStorage',{getItem:()=>'{invalid'});expect(readSyllabusSort('key')).toEqual({});
 });
});

describe('syllabus sorting controls',()=>{
 function render(teacher:boolean,storage?:Partial<SyllabusSort>){
  const data=emptyData();data.settings=[{...config,id:syllabusConfigId('al','paid'),columns:defaultSyllabusColumns,useBuiltIn:false,hiddenIds:[]}];
  const rows=topics.map(row=>({...row,courseId:'al',batchId:'paid',inSyllabus:true,published:true}));rows.push({id:'draft',title:'Unpublished secret',courseId:'al',batchId:'paid',inSyllabus:true,published:false});
  if(storage)vi.stubGlobal('localStorage',{getItem:(key:string)=>key===syllabusSortKey('u','al','paid')?JSON.stringify(storage):null});
  return renderToStaticMarkup(<AppContext.Provider value={{data,identity:{uid:'u',teacher},studentId:'s',notify:()=>{}} as any}><MemoryRouter><Syllabus lessons={rows} courseId="al" batchId="paid" teacher={teacher} onCreate={()=>{}} onEdit={()=>{}} onQuiz={()=>{}} onFlashcards={()=>{}}/></MemoryRouter></AppContext.Provider>);
 }
 it.each([true,false])('provides column and two-level sorting for teacher=%s',teacher=>{
  const html=render(teacher);for(const label of ['Sort syllabus by column','Syllabus sort direction','Second syllabus sort column','Second syllabus sort direction','Reset to teaching order','Sort by Textbook syllabus'])expect(html).toContain(label);
  expect(html).toContain('aria-sort="ascending"');expect(html.includes('Arrange order')).toBe(teacher);
 });
 it('restores a personal sort while hiding drafts from students and keeping original row numbers',()=>{
  const html=render(false,{column:'topic',direction:'asc'}),body=html.split('<tbody>')[1];expect(body.indexOf('>Topic 1</button>')).toBeLessThan(body.indexOf('>Topic 2</button>'));expect(body.indexOf('>Topic 2</button>')).toBeLessThan(body.indexOf('>Topic 10</button>'));expect(body).not.toContain('Unpublished secret');
  expect(body).toContain('<td>3</td>');expect(html).toContain('value="topic" selected=""');
 });
});
