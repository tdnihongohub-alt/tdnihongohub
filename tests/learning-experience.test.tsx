import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { learningTasks } from '../src/learning-tasks';
import { modulePerformance } from '../src/module-performance';
import { ModulePerformanceSummary } from '../src/ModulePerformance';
import { moduleRanking,performanceRankingChanges } from '../src/performance-rankings';
import { cleanTaskDates,planMonday,spreadLearningTasks } from '../src/daily-learning-plan';
import { studentLocations } from '../src/StudentLocationAnalysis';
import { defaultSyllabusColumns,checkedSyllabusColumns,syllabusGridChange } from '../src/syllabus-columns';
import { changedSyllabus,restoreSyllabus } from '../src/syllabus-management';

function fixture(){
 const data=emptyData();data.courses=[{id:'al',active:true,access:'free',published:true}];data.batches=[{id:'paid',courseId:'al',name:'Theory',active:true,access:'paid'}];
 data.students=['one','two','three'].map((id,i)=>({id,fullName:id,active:true,city:i===0?'  Colombo  ':i===1?'colombo':''}));
 data.enrollments=data.students.map(s=>({id:s.id,studentId:s.id,batchId:'paid',courseId:'al',status:'active'}));
 data.studentLinks=data.students.map(s=>({id:'uid-'+s.id,studentId:s.id}));
 data.courseAccess=data.students.map(s=>({id:s.id,studentId:s.id,courseId:'al',active:true}));
 data.lessons=[{id:'l',courseId:'al',batchId:'paid',title:'First lesson',notes:'Notes',recordingUrl:'https://youtu.be/abcdefghijk',published:true}];
 data.assignments=[{id:'q',kind:'form',courseId:'al',batchId:'paid',lessonId:'l',title:'Quiz',published:true,releaseAt:0,deadlineAt:0,maxMark:10}];
 data.attendance=data.students.map((s,i)=>({id:s.id,studentId:s.id,batchId:'paid',date:'2026-12-01',status:i===2?'Absent':'Present'}));
 data.submissions=data.students.map((s,i)=>({id:s.id,studentId:s.id,assignmentId:'q',status:'reviewed',mark:i===0?10:5}));
 data.taskProgress=[{id:'p',uid:'uid-one',taskId:'recording:l',batchId:'paid',complete:true},{id:'p2',uid:'uid-one',taskId:'notes:l',batchId:'paid',complete:true}];return data;
}
describe('module places and private performance records',()=>{
 it('ranks current members by real performance and changes after source work changes',()=>{
  const data=fixture(),before=structuredClone(data),ranked=moduleRanking(data,'paid');expect(ranked.map(r=>r.student.id)).toEqual(['one','two','three']);expect(ranked[0]).toMatchObject({rank:1,medal:'🥇'});expect(data).toEqual(before);
  data.enrollments[0].status='suspended';expect(moduleRanking(data,'paid')[0].student.id).toBe('two');
 });
 it('shares a place for equal percentages and excludes visitors with no membership',()=>{
  const data=fixture();data.students.push({id:'visitor',fullName:'Visitor',active:true});data.attendance[2].status='Present';
  const rows=moduleRanking(data,'paid');expect(rows[1].rank).toBe(2);expect(rows[2].rank).toBe(2);expect(rows).toHaveLength(3);
 });
 it('writes only each student’s own private result, is idempotent, refreshes daily and resolves removed access',()=>{
  const data=fixture(),now=Date.parse('2026-12-18T07:00:00Z'),changes=performanceRankingChanges(data,now);
  expect(changes.every(c=>c.table==='studentAlerts'&&c.row.audience==='student'&&c.row.kind==='performance')).toBe(true);
  expect(JSON.stringify(changes)).not.toContain('fullName');expect(changes[0].row).not.toHaveProperty('leaderboard');
  data.studentAlerts=changes.map(c=>c.row);expect(performanceRankingChanges(data,now)).toEqual([]);expect(performanceRankingChanges(data,now+86400000)).toHaveLength(3);
  data.enrollments[0].status='suspended';expect(performanceRankingChanges(data,now).some(c=>c.row.studentId==='one'&&c.row.state==='resolved')).toBe(true);
 });
 it('does not turn a manual quiz tick into a quiz mark and hides the large breakdown until opened',()=>{
  const data=fixture(),before=modulePerformance(data,'two','paid')!;
  data.taskProgress.push({id:'manual',uid:'uid-two',taskId:'assignment:q',batchId:'paid',complete:true});expect(modulePerformance(data,'two','paid')!.percent).toBe(before.percent);
  const html=renderToStaticMarkup(<ModulePerformanceSummary record={before} compact completed={1} total={3}/>);expect(html).toContain('View my progress');expect(html).not.toContain('module-performance-breakdown');
 });
});
describe('manageable personal learning weeks',()=>{
 it('spreads every available activity over selected days without changing content or deadlines',()=>{
  const data=fixture(),tasks=learningTasks(data,'al','paid','one'),before=structuredClone(tasks),dates=spreadLearningTasks(tasks,'2026-12-14',[0,2,4]);
  expect(Object.keys(dates)).toHaveLength(tasks.length);expect(new Set(Object.values(dates)).size).toBe(3);expect(tasks).toEqual(before);
  expect(()=>spreadLearningTasks(tasks,'2026-12-14',[])).toThrow('at least one');
 });
 it('removes unavailable tasks, unplanned entries and dates outside the week',()=>{
  const tasks=learningTasks(fixture(),'al','paid','one');expect(planMonday('2026-12-20')).toBe('2026-12-14');
  expect(cleanTaskDates(tasks,{'recording:l':'2026-12-15','notes:l':'2027-01-01','assignment:q':'','unknown':'2026-12-16'},'2026-12-14')).toEqual({'recording:l':'2026-12-15'});
 });
});
describe('teacher location insights and syllabus grids',()=>{
 it('normalizes locations, counts missing values and respects module membership',()=>{
  const data=fixture();expect(studentLocations(data)).toEqual({total:3,missing:1,locations:[{label:'Colombo',count:2}]});
  data.enrollments[0].status='suspended';expect(studentLocations(data,'al','paid').total).toBe(2);data.students[2].deleted=true;expect(studentLocations(data).total).toBe(2);
 });
 it('allows new reordered columns but preserves a visible topic and rejects duplicate names',()=>{
  expect(checkedSyllabusColumns([...defaultSyllabusColumns,{id:'custom-revision',label:'Revision',visible:true}])).toHaveLength(10);
  expect(()=>checkedSyllabusColumns(defaultSyllabusColumns.map(c=>({...c,visible:false})))).toThrow('Topic');
  expect(()=>checkedSyllabusColumns([...defaultSyllabusColumns,{id:'custom-x',label:'Meaning',visible:true}])).toThrow('different name');
 });
 it('keeps class coverage separate from student progress and preserves custom planning when clearing or restoring',()=>{
  const config={id:'scope',name:'My syllabus',columns:defaultSyllabusColumns,hiddenIds:[],useBuiltIn:true};
  const next=syllabusGridChange(config,['topic'],{'custom-textbook':'Unit 4'},'done');expect(next.statuses.topic).toBe('done');expect(next.cells.topic['custom-textbook']).toBe('Unit 4');expect(config).not.toHaveProperty('statuses');
  expect(()=>syllabusGridChange(config,['topic'],{other:'x'})).toThrow();
  const cleared=changedSyllabus(next,['topic'],'New syllabus',true,['topic']);expect(cleared.columns).toEqual(defaultSyllabusColumns);expect(restoreSyllabus(cleared,[]).cells.topic['custom-textbook']).toBe('Unit 4');
 });
});
