import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { browseCourses } from '../src/public-course-browser';
import { emptyData } from '../src/domain';
import { CulturalHero } from '../src/CulturalHero';
import { PublicLessonTopics } from '../src/PublicLessonTopics';
import { publicNavigation } from '../src/public-navigation';

describe('public course discovery',()=>{
 it('shows mixed courses in free and paid views and excludes retired or unpublished courses',()=>{
  const data=emptyData();data.courses=[
   {id:'free',published:true,active:true,access:'free',category:'N5'},
   {id:'mixed',published:true,active:true,access:'free',category:'A/L'},
   {id:'paid',published:true,active:true,access:'paid',category:'N4'},
   {id:'draft',published:false,active:true,access:'free'},
   {id:'inactive',published:true,active:false,access:'free'},
   {id:'deleted',published:true,active:true,deleted:true,access:'paid'},
  ];data.batches=[{id:'theory',courseId:'mixed',active:true,access:'paid'},{id:'old',courseId:'free',active:false,access:'paid'}];
  expect(browseCourses(data).map(c=>c.id)).toEqual(['free','mixed','paid']);
  expect(browseCourses(data,'Free').map(c=>c.id)).toEqual(['free','mixed']);
  expect(browseCourses(data,'Paid').map(c=>c.id)).toEqual(['mixed','paid']);
  expect(browseCourses(data,'Paid','N4').map(c=>c.id)).toEqual(['paid']);
 });
 it('uses the five public destinations in the illustrated homepage navigation',()=>{
  const html=renderToStaticMarkup(<MemoryRouter><CulturalHero/></MemoryRouter>);
  for(const item of publicNavigation){expect(html).toContain(`href="${item.to}"`);expect(html).toContain(item.label);}
  expect(html).not.toContain('YOUR LEARNING TOOLKIT');expect(html).not.toContain('href="/student/');
 });
 it('keeps related quizzes inside their topic and leaves unrelated quizzes for the quiz list',()=>{
  const lessons=[{id:'a',title:'Japan basics',sectionType:'topic',weekNumber:1,weekTitle:'Basic information',notes:'Notes'},{id:'b',title:'Japan video',sectionType:'topic',weekNumber:1,weekTitle:'Basic information',quizId:'old-link'},{id:'c',title:'Family',sectionType:'topic',weekNumber:2}];
  const quizzes=[{id:'q',lessonId:'a',title:'Basics quiz'},{id:'old-link',title:'Linked video quiz'},{id:'unrelated',title:'Other quiz'}];
  const html=renderToStaticMarkup(<MemoryRouter><PublicLessonTopics lessons={lessons} quizzes={quizzes}/></MemoryRouter>);
  expect(html.match(/<details /g)).toHaveLength(2);expect(html).toContain('Topic 1: ');expect(html).toContain('Basic information');
  expect(html).toContain('/share/quiz/q');expect(html).toContain('/share/quiz/old-link');expect(html).not.toContain('/share/quiz/unrelated');
 });
});
