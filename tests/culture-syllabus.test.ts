import { describe,it,expect } from 'vitest';
import { cultureSyllabus,cultureTopicForWeek,cultureLessonPatch } from '../src/culture-syllabus';
import { weekGroups } from '../src/weekly-learning';
describe('Culture syllabus',()=>{
 it('has 11 culture categories, 12 ordered festival months, and revision',()=>{
  expect(cultureSyllabus).toHaveLength(24);
  expect(cultureSyllabus.map(t=>t.number)).toEqual(Array.from({length:24},(_,i)=>i+1));
  expect(cultureSyllabus.slice(11,23).map(t=>t.japanese)).toEqual(Array.from({length:12},(_,i)=>(i+1)+'月のお祭り'));
  expect(cultureSyllabus[23].title).toBe('Revision');
  expect(cultureSyllabus.every(t=>t.subtopics.length>0)).toBe(true);
 });
 it('groups repeated legacy themes into a topic and retains individual recording identities',()=>{
  expect(cultureTopicForWeek(7)?.number).toBe(cultureTopicForWeek(13)?.number);
  expect(cultureTopicForWeek(3)?.number).toBe(cultureTopicForWeek(14)?.number);
  expect(cultureTopicForWeek(22)?.title).toBe('February Festivals');
  const lessons=[{id:'recording-a',title:'Daily life',...cultureLessonPatch(7)},{id:'recording-b',title:'Home tour',...cultureLessonPatch(7)}];
  const groups=weekGroups(lessons);
  expect(groups).toHaveLength(1);
  expect(groups[0].label).toBe('Topic');
  expect(groups[0].lessons.map(l=>l.id)).toEqual(['recording-a','recording-b']);
 });
 it('maps every previous quiz week and preserves all teaching themes',()=>{
  const weeks=[1,2,3,4,5,6,7,9,10,11,13,14,16,17,18,20,22,23,24,25,26,27,28,29,30,31,32,33];
  expect(weeks.every(week=>!!cultureTopicForWeek(week))).toBe(true);
  expect(cultureSyllabus[9].subtopics).toContain('Religion & Spirituality');
  expect(cultureSyllabus[7].title).toBe('Japanese Traditional Arts & Entertainment');
 });
});

