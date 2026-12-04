import { describe, expect, it } from 'vitest';
import { reminderMessage } from '../src/reminder-message';

describe('copyable reminders',()=>{
 it('keeps the existing English class wording and inserts the selected lesson and note',()=>{
  const text=reminderMessage({language:'en',kind:'class',name:'Amaya',group:'2027 A/L · Grammar',month:'2026-12',lesson:'Lesson 1',extra:'Bring your notebook.'});
  expect(text).toContain('Hi Amaya,');
  expect(text).toContain('class schedule and Zoom link');
  expect(text).toContain('Lesson: Lesson 1');
  expect(text).toContain('Bring your notebook.');
 });
 it('writes class, fee and homework reminders in Sinhala without translating proper names',()=>{
  const base={language:'si' as const,name:'අමායා',group:'2027 A/L · Grammar',month:'2026-12',lesson:'Lesson 1'};
  const classText=reminderMessage({...base,kind:'class'});
  expect(classText).toContain('අමායා වෙත,');
  expect(classText).toContain('පන්ති කාලසටහන');
  expect(classText).toContain('පාඩම: Lesson 1');
  expect(reminderMessage({...base,kind:'fees'})).toContain('2026 දෙසැම්බර්');
  expect(reminderMessage({...base,kind:'homework'})).toContain('පැවරුම්');
  expect(classText).toContain('2027 A/L · Grammar');
 });
});
