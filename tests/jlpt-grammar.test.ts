import {describe,it,expect} from 'vitest';
import {jlptGrammar,grammarSyllabusRows,grammarPlanLines,withGrammarSyllabus} from '../src/jlpt-grammar';
import {applySyllabusOrder,moveSyllabus} from '../src/syllabus-order';
describe('N4 and N5 grammar syllabuses',()=>{
 it('covers all supplied points without merging different uses',()=>{
  expect(grammarSyllabusRows('N4')).toHaveLength(132);expect(grammarSyllabusRows('N5')).toHaveLength(84);
  expect(new Set(jlptGrammar.map(row=>row.id)).size).toBe(216);
  expect(jlptGrammar.filter(row=>row.level==='N4'&&row.pattern==='のに')).toHaveLength(2);
  expect(jlptGrammar.filter(row=>row.level==='N4'&&row.pattern==='そうだ')).toHaveLength(2);
  expect(jlptGrammar.every(row=>row.pattern&&row.reading&&row.romaji&&row.meaning)).toBe(true);
  for(const level of ['N4','N5'])expect(grammarPlanLines(level)).toHaveLength(grammarSyllabusRows(level).length);
 });
 it('saves a new order independently of week names and links',()=>{
  const rows=grammarSyllabusRows('N5').slice(0,3).map(row=>({...row,syllabusQuizId:'keep-'+row.id}));
  const moved=moveSyllabus(rows,rows[2].id,1);
  expect(moved.map(row=>row.id)).toEqual([rows[2].id,rows[0].id,rows[1].id]);
  expect(applySyllabusOrder(rows,moved.map(row=>row.id))).toEqual(moved);
  expect(moved.map(row=>row.weekNumber)).toEqual([3,1,2]);
  expect(moved.every(row=>row.syllabusQuizId==='keep-'+row.id)).toBe(true);
  expect(rows[0].syllabusOrder).toBe(1);
 });
 it('rejects invalid positions without removing topics',()=>{
  const rows=grammarSyllabusRows('N4');for(const value of [0,-1,133,1.5])expect(()=>moveSyllabus(rows,rows[0].id,value)).toThrow();
  expect(()=>moveSyllabus(rows,'unknown',1)).toThrow();expect(rows).toHaveLength(132);
 });
 it('merges saved edits once and keeps new topics when an older order is restored',()=>{
  const saved={...grammarSyllabusRows('N4')[0],title:'Teacher edited title',syllabusMeaning:'සිංහල'};
  const rows=withGrammarSyllabus([saved],'squad-n4');expect(rows).toHaveLength(132);expect(rows.find(row=>row.id===saved.id)).toEqual(saved);
  expect(withGrammarSyllabus([],'al')).toEqual([]);
  expect(applySyllabusOrder(rows,[rows[2].id,rows[2].id,'removed-topic'])).toHaveLength(132);
  expect(applySyllabusOrder(rows,[rows[2].id])[0].id).toBe(rows[2].id);
 });
});
