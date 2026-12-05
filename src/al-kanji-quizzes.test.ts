import { describe,it,expect } from 'vitest';
import { alKanjiLessonRecords,alKanjiQuizRecord,alKanjiQuizzes,alKanjiTopics } from './al-kanji-quizzes';
import { adjectiveWords,contrastWords,lessonFourWords,suruWords } from './al-kanji-vocabulary';
import { validateSchedule } from './assignment-scheduling';
import { autoQuizResult } from './auto-quiz';

describe('A/L teacher-supplied Kanji quizzes',()=>{
 it('covers every deduplicated vocabulary item and contrasting pair',()=>{
  for(const topic of alKanjiTopics){
   const quizzes=alKanjiQuizzes.filter(q=>q.topicId===topic.id),covered=new Set(quizzes.flatMap(q=>q.targetWords));
   const expected=topic.words?.map(w=>w.word)||topic.pairs!.map(p=>p.left);
   expect(covered).toEqual(new Set(expected));
   expect(new Set(quizzes.flatMap(q=>q.questions.map(x=>x.id))).size).toBe(quizzes.length*20);
   for(const q of quizzes)expect(q.targetWords.length+q.reviewWords.length).toBe(topic.words?10:20);
  }
 });
 it('uses corrected readings and meanings and labels non-antonym pairs accurately',()=>{
  expect(adjectiveWords.find(w=>w.word==='無い')?.reading).toBe('ない');
  expect(adjectiveWords.some(w=>w.word==='病い'||w.word==='人気な')).toBe(false);
  expect(adjectiveWords.find(w=>w.word==='親しい')?.meaning).toContain('කුලුපග');
  expect(contrastWords.find(w=>w.left==='最大')?.right).toBe('最小');
  for(const pair of contrastWords.filter(p=>p.contrast)){
   const question=alKanjiQuizzes.flatMap(q=>q.questions).find(q=>q.label.includes(`「${pair.left}」↔`));
   expect(question?.label).toContain('සසඳන යුගලය');
  }
  for(const words of [suruWords,adjectiveWords,lessonFourWords])expect(new Set(words.map(w=>w.word)).size).toBe(words.length);
 });
 it('has 20 valid, distinct questions, balanced answer positions and a working key in every quiz',()=>{
  for(const q of alKanjiQuizzes){
   expect(q.questions).toHaveLength(20);
   expect(new Set(q.questions.map(x=>x.label)).size).toBe(20);
   expect([0,1,2,3].map(slot=>q.questions.filter(x=>x.correctOption===slot).length)).toEqual([5,5,5,5]);
   const record=alKanjiQuizRecord(q,'al','kanji');
   expect(()=>validateSchedule(record)).not.toThrow();
   for(const question of q.questions){expect(question.options).toHaveLength(4);expect(question.explanation).toBeTruthy();expect(question.label).toMatch(/[\u0D80-\u0DFF]/);}
   const correct=Object.fromEntries(q.questions.map(x=>[x.id,x.options[x.correctOption!]]));
   expect(autoQuizResult(record,correct).score).toBe(20);
   const wrong=Object.fromEntries(q.questions.map(x=>[x.id,x.options[(x.correctOption!+1)%4]]));
   expect(autoQuizResult(record,wrong).score).toBe(0);
   expect(autoQuizResult(record,{},true).score).toBe(0);
  }
 });
 it('links all quizzes to their module-scoped topics, enables timed redo, and never opens public access',()=>{
  const lessons=alKanjiLessonRecords('al','kanji');
  expect(lessons).toHaveLength(4);
  for(const quiz of alKanjiQuizzes){const q=alKanjiQuizRecord(quiz,'al','kanji');expect(lessons.some(l=>l.id===q.lessonId)).toBe(true);expect(q.batchIds).toEqual(['kanji']);expect(q.audience).toBe('batches');expect(q.published).toBe(true);expect(q.publicShare).toBe(false);expect(q.timeLimitMinutes).toBe(20);expect(q.allowRedo).toBe(true);expect(q.deadlineAt).toBe(0);}
  expect(lessons.every(l=>l.weekNumber===undefined&&l.published&&l.batchId==='kanji'&&!l.publicShare)).toBe(true);
 });
});
