import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { emptyData } from '../src/domain';
import { freeSquadRecords,openFreeCourse } from '../src/free-squads';
import { registrationComplete,validateRegistration } from '../src/student-registration';
import { registrationApproval } from '../src/registration-approval';
import { teachingModules } from '../src/weekly-learning';
import { FreeSquads } from '../src/FreeSquads';
import { AppContext } from '../src/store';
const profile={id:'u',displayName:'Learner',phone:'0771112222',age:17,preferredBatch:'N5 squad',preferredBatchId:'squad-n5-batch',registrationCompleted:true,city:'Galle',candidateType:'school',school:'Test School'};
describe('free squad onboarding',()=>{
 it('provides six separate free modules which are publicly readable, preserving public free courses',()=>{
  expect(freeSquadRecords()).toHaveLength(6);expect(new Set(freeSquadRecords().map(s=>s.course.id)).size).toBe(6);
  for(const {course,batch} of freeSquadRecords()){expect(course.access).toBe('free');expect(openFreeCourse(course)).toBe(true);expect(batch.monthlyFee).toBe(0);}
  expect(openFreeCourse({id:'public',access:'free',published:true,active:true})).toBe(true);
 });
 it('opens free squads without approval and keeps optional registered progress separate',()=>{
  const data=emptyData();for(const {course,batch} of freeSquadRecords()){data.courses.push(course);data.batches.push(batch);}data.users=[profile];
  expect(teachingModules(data,'','u')).toHaveLength(6);
  const changes=registrationApproval(data,'u','__new__',profile.preferredBatchId);
  for(const {table,row} of changes)data[table].push(row);
  expect(data.students[0]).toMatchObject({city:'Galle',school:'Test School',candidateType:'school'});
  expect(teachingModules(data,'STU-u','u')).toHaveLength(6);
  expect(changes.some(c=>['payments','feeMonths'].includes(c.table))).toBe(false);
 });
 it('requires city and school for school students and clears school for private candidates',()=>{
  expect(registrationComplete(profile)).toBe(true);
  for(const invalid of [{city:''},{school:''},{candidateType:'invalid'}])expect(()=>validateRegistration({...profile,...invalid})).toThrow();
  expect(validateRegistration({...profile,candidateType:'private',school:'Old school'})).toMatchObject({city:'Galle',candidateType:'private',school:''});
 });
 it('renders direct learning actions and community counts on all six squad cards',()=>{
  const data=emptyData();data.courses=freeSquadRecords().map(s=>s.course);data.settings=[{id:'communityStats',counts:{n5:115}}];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,demo:true} as any}><MemoryRouter><FreeSquads/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('115 community members');expect(html).toContain('O/L squad');expect(html).toContain('/courses/squad-n3');expect((html.match(/Browse free lessons</g)||[])).toHaveLength(6);
 });
 it('also shows newly published free courses without a squad key',()=>{
  const data=emptyData();data.courses=[{id:'free-kanji',title:'Free Kanji Practice',category:'N4',access:'free',published:true,active:true,approvalRequired:false},{id:'hidden',title:'Hidden',category:'N4',access:'free',published:false,active:true}];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,demo:true} as any}><MemoryRouter><FreeSquads compact/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Free Kanji Practice');expect(html).toContain('Browse free lessons');expect(html).not.toContain('Hidden');
 });
});
