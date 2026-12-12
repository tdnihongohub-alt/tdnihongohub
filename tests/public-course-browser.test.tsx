import React from 'react';
import { describe,it,expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { browseCourses,publicRecordings } from '../src/public-course-browser';
import { Courses } from '../src/Public';
import { AppContext } from '../src/store';
import { pageMetadata } from '../src/search-metadata';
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
 it('uses one free-course destination without a second overlapping lesson library',()=>{
  const html=renderToStaticMarkup(<MemoryRouter><CulturalHero/></MemoryRouter>);
  for(const item of publicNavigation){expect(html).toContain(`href="${item.to}"`);expect(html).toContain(item.label);}
  expect(publicNavigation).toHaveLength(6);expect(html).toContain('Free courses');expect(html).toContain('href="/vocabulary"');expect(html).toContain('href="/interview"');expect(html).not.toContain('/free-lessons');
  expect(html).not.toContain('YOUR LEARNING TOOLKIT');expect(html).not.toContain('href="/student/');
 });
 it('keeps public recordings inside the course page while hiding paid and draft recordings',()=>{
  const data=emptyData();data.courses=[{id:'free',title:'Free course',published:true,active:true,access:'free'}];
  data.batches=[{id:'locked',courseId:'free',access:'paid',active:true,monthlyFee:100}];
  data.lessons=[{id:'video',title:'Public video',courseId:'free',published:true,visibility:'public',recordingUrl:'https://youtu.be/abcdefghi12'},{id:'draft',title:'Draft video',courseId:'free',published:false,visibility:'public',recordingUrl:'https://youtu.be/abcdefghi12'},{id:'private',title:'Paid video',courseId:'free',batchId:'locked',published:true,visibility:'public',recordingUrl:'https://youtu.be/abcdefghi12'}];
  expect(publicRecordings(data).map(row=>row.id)).toEqual(['video']);
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,demo:true,identity:null} as any}><MemoryRouter initialEntries={['/courses?view=recordings']}><Courses/></MemoryRouter></AppContext.Provider>);
  expect(html).toContain('Public recordings.');expect(html).toContain('Public video');expect(html).not.toContain('Paid video');expect(html).not.toContain('Draft video');expect(html).not.toContain('Find your squad');
  expect(pageMetadata('/free-lessons').canonical).toBe('https://tdnihongohub.com/courses');
 });
 it('keeps related quizzes inside their topic and leaves unrelated quizzes for the quiz list',()=>{
  const lessons=[{id:'a',title:'Japan basics',sectionType:'topic',weekNumber:1,weekTitle:'Basic information',notes:'Notes'},{id:'b',title:'Japan video',sectionType:'topic',weekNumber:1,weekTitle:'Basic information',quizId:'old-link'},{id:'c',title:'Family',sectionType:'topic',weekNumber:2}];
  const quizzes=[{id:'q',lessonId:'a',title:'Basics quiz'},{id:'old-link',title:'Linked video quiz'},{id:'unrelated',title:'Other quiz'}];
  const html=renderToStaticMarkup(<MemoryRouter><PublicLessonTopics lessons={lessons} quizzes={quizzes}/></MemoryRouter>);
  expect(html.match(/<details /g)).toHaveLength(2);expect(html).toContain('Topic 1: ');expect(html).toContain('Basic information');
  expect(html).toContain('/share/quiz/q');expect(html).toContain('/share/quiz/old-link');expect(html).not.toContain('/share/quiz/unrelated');
 });
});
