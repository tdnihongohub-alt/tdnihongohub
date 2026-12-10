import { describe,expect,it } from 'vitest';
import { emptyData } from './domain';
import { culturePdfNotes,culturePdfPlan,culturePdfQuestionCount,culturePdfQuestions,culturePdfTopicCount } from './culture-pdf-pack';
import { cultureSyllabus } from './culture-syllabus';

describe('A/L Culture PDF draft pack',()=>{
 it('covers every syllabus topic with readable bilingual questions and notes',()=>{
  expect(culturePdfTopicCount).toBe(24);
  expect(culturePdfQuestionCount).toBe(120);
  for(const topic of cultureSyllabus){
   const questions=culturePdfQuestions(topic.number),notes=culturePdfNotes(topic.number);
   expect(questions).toHaveLength(5);
   expect(notes[0].body).toContain(topic.subtopics[0]);
   expect(notes[1].body).toMatch(/[\u0d80-\u0dff]/);
   for(const question of questions){
    expect(question.label).toMatch(/[\u3040-\u30ff]/);
    expect(question.label).toMatch(/[\u0d80-\u0dff]/);
    expect(question.explanation).toMatch(/[\u0d80-\u0dff]/);
    expect(question.options).toHaveLength(4);
    expect(new Set(question.options).size).toBe(4);
    expect(question.options[question.correctOption!]).toBeTruthy();
   }
  }
 });
 it('creates linked drafts once and leaves saved teacher changes untouched',()=>{
  const data=emptyData();data.batches.push({id:'culture-1',name:'Japanese Culture',courseId:'al',cultureSyllabusEdition:'2026-11-29'});
  const changes=culturePdfPlan(data,'culture-1');
  expect(changes.filter(change=>change.table==='lessons')).toHaveLength(24);
  expect(changes.filter(change=>change.table==='lessonNotes')).toHaveLength(24);
  expect(changes.filter(change=>change.table==='assignments')).toHaveLength(24);
  for(const change of changes){expect(change.row.published).toBe(false);data[change.table].push(change.row);}
  expect(data.assignments.every(quiz=>data.lessons.some(lesson=>lesson.id===quiz.lessonId&&lesson.weekNumber===Number(quiz.id.split('-T')[1])))).toBe(true);
  data.lessonNotes[0].body='Teacher edit';
  expect(culturePdfPlan(data,'culture-1')).toEqual([]);
  expect(data.lessonNotes[0].body).toBe('Teacher edit');
 });
});
