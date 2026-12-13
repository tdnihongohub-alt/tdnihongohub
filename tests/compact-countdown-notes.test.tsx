import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,it,expect,vi } from 'vitest';
import { examTimer } from '../src/exam-timer';
import { ExamFullScreen } from '../src/ExamCountdown';
import { lessonNote,noteSections } from '../src/lesson-note';
import { lessonContentPlan } from '../src/lesson-content';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { NoteContent,blockNoteShortcut } from '../src/ProtectedNotes';
import { LessonEditor } from '../src/LessonEditor';

describe('compact countdown detail',()=>{
 it('calculates days, hours, minutes and seconds in Sri Lanka time',()=>{
  const now=Date.parse('2027-07-02T10:20:30+05:30');
  expect(examTimer('2027-07-04','10:30',now)).toMatchObject({days:2,hours:0,minutes:9,seconds:30});
  expect(examTimer('2027-07-04',undefined,Date.parse('2027-07-03T23:59:00+05:30'))).toMatchObject({days:0,hours:0,minutes:1});
  expect(examTimer('2027-07-04','10:30',Date.parse('2027-07-04T10:31:00+05:30')).total).toBe(0);
 });
 it('offers full-screen window controls with all four time units',()=>{
  const html=renderToStaticMarkup(<ExamFullScreen exam={{id:'exam',title:'JLPT',examDate:'2027-07-04',examTime:'10:30'}} onClose={()=>{}}/>);
  for(const text of ['Restore smaller window','Minimise window','Close','days','hours','minutes','seconds','Sri Lanka time'])expect(html).toContain(text);
 });
});

describe('multiple protected lesson notes',()=>{
 const parts=[{id:'one',title:'Traditional sitting items',body:'座布団\n\nකුෂන්'},{id:'two',title:'Traditional houses',body:'日本の家'}];
 const lesson={id:'video',title:'Japanese home',courseId:'al',batchId:'',module:'Culture',recordingUrl:'https://youtu.be/abcdefghijk',resourceUrl:'',notes:'Original text',published:true,visibility:'members'};
 it('saves several titled notes under the same video and keeps their whitespace',()=>{
  const note=lessonNote('video','','now','',parts);
  expect(note.sections).toEqual(parts);expect(note.body).toContain('座布団\n\nකුෂන්');
  const plan=lessonContentPlan(emptyData(),lesson,undefined,note);
  expect(plan.find(c=>c.table==='lessons')?.row).toMatchObject({recordingUrl:lesson.recordingUrl,noteCount:2,hasManagedNotes:true});
  expect(plan.find(c=>c.table==='lessonNotes')?.row.sections).toEqual(parts);
 });
 it('loads legacy note text without alteration and keeps titles when copying',()=>{
  const legacy={id:'video',body:'Old note\n\nSecond paragraph',published:true,releaseAt:0};
  expect(noteSections(legacy)[0].body).toBe(legacy.body);
  const copy={...lessonNote('video','','now','',parts),id:'copy',published:false};
  expect(noteSections(copy)).toEqual(parts);
 });
 it('keeps a whole note set under its chosen release time and validates removal or empty notes',()=>{
  const note=lessonNote('video','','scheduled','2027-07-04T08:00',parts);
  expect(note.releaseAt).toBe(Date.parse('2027-07-04T08:00:00+05:30'));
  expect(lessonNote('video','','now','',[])).toMatchObject({body:'',published:false,sections:[]});
  expect(()=>lessonNote('video','','now','',[{id:'empty',title:'New note',body:''}])).toThrow('Each note needs');
  expect(()=>lessonNote('video','','now','',[...parts,parts[0]])).toThrow('unique IDs');
 });
 it('protects student and visitor note content while allowing administrator copying',()=>{
  const note=lessonNote('video','','now','',parts);
  const render=(teacher:boolean)=>renderToStaticMarkup(<AppContext.Provider value={{identity:{teacher}} as any}><NoteContent note={note}/></AppContext.Provider>);
  expect(render(false)).toContain('protected-note-content');expect(render(true)).not.toContain('protected-note-content');
  expect(render(true)).toContain('admin-note-content');expect(render(false)).toContain('Traditional houses');
  for(const key of ['a','c','x','s','p']){const preventDefault=vi.fn();blockNoteShortcut({key,ctrlKey:true,metaKey:false,preventDefault});expect(preventDefault).toHaveBeenCalledOnce();}
  const allow=vi.fn();blockNoteShortcut({key:'ArrowDown',ctrlKey:false,metaKey:false,preventDefault:allow});expect(allow).not.toHaveBeenCalled();
 });
 it('opens the video note editor with the original text and a second note ready to type',()=>{
  const data=emptyData();data.lessons=[lesson];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data} as any}><LessonEditor row={lesson} initialAddNote onClose={()=>{}}/></AppContext.Provider>);
  expect(html).toContain('Original text');expect(html).toContain('Note 2');expect(html).toContain('Add another note');expect(html).toContain('Move up');
 });
});
