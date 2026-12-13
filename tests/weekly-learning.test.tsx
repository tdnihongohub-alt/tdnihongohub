import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import { emptyData } from '../src/domain';
import { registrationApproval } from '../src/registration-approval';
import { AppContext } from '../src/store';
import { WeeklyClass } from '../src/WeeklyClass';
import { LessonMedia } from '../src/LessonMedia';
import { ModuleCards } from '../src/TeachingModules';
import { canOpenModule, courseEnrollmentRow } from '../src/course-enrollment';
import { moduleLessons, noticeRead, noticeVersion, studentNotices, teachingModules, weekGroups } from '../src/weekly-learning';
import { fieldsFor } from '../src/ui';
function fixture(){const data=emptyData();data.courses=[{id:'al',title:'A/L Japanese',category:'A/L',access:'paid',published:true,active:true}];data.students=[{id:'s',active:true}];data.batches=[{id:'a',name:'2027 A/L Theory',courseId:'al',access:'paid',active:true},{id:'b',name:'2028 A/L Theory',courseId:'al',access:'paid',active:true},{id:'c',name:'Private batch',courseId:'al',access:'paid',active:true}];data.enrollments=[{id:'s_a',studentId:'s',batchId:'a',courseId:'al',status:'active'},{id:'s_b',studentId:'s',batchId:'b',courseId:'al',status:'active'}];data.courseAccess=[{id:'s_al',studentId:'s',courseId:'al',active:true}];data.lessons=[{id:'l1',title:'Particles',module:'Grammar',courseId:'al',batchId:'a',weekNumber:1,notes:'Your lesson notes',recordingUrl:'',published:true,tutes:[{id:'t',title:'Grammar tute',url:'https://example.com/tute.pdf'}]},{id:'hidden',title:'Other batch secret',courseId:'al',batchId:'c',weekNumber:1,published:true}];data.announcements=[{id:'notice',courseId:'al',batchId:'a',title:'Class notice',body:'Please bring your worksheet.'}];data.sessions=[{id:'session',batchId:'a',courseId:'al',date:'2099-01-01',time:'18:00',duration:90,status:'scheduled'}];return data;}
function render(page:React.ReactNode,teacher=false,path='/student/course/al?batch=a',prepare?:(data:ReturnType<typeof fixture>)=>void){const data=fixture();prepare?.(data);const context={data,identity:{uid:'u',teacher,verified:true},studentId:'s',batch:async()=>{},save:async()=>{},notify:()=>{}} as any;return renderToStaticMarkup(<AppContext.Provider value={context}><MemoryRouter initialEntries={[path.includes('lessonView=')?path:path+(path.includes('?')?'&':'?')+'lessonView=grouped']}><Routes><Route path="*" element={page}/><Route path="/student/course/:id" element={page}/><Route path="/teacher/modules/:id" element={page}/></Routes></MemoryRouter></AppContext.Provider>);}
describe('weekly class folders',()=>{
 it('marks paid modules and keeps them locked after a free course membership',()=>{
  const teacherCards=render(<ModuleCards teacher courseId="al"/>,true);
  expect(teacherCards).toContain('Paid module · teacher assigned');
  expect(teacherCards).toContain('Assign student to module');
  const studentCards=render(<ModuleCards courseId="al"/>);
  expect(studentCards).toContain('Paid module · teacher assigned');
  expect(studentCards).not.toContain('Assign student to module');
  const data=fixture();
  data.courseAccess=[];
  data.enrollments=[];
  expect(canOpenModule(data,'s',data.batches[0])).toBe(false);
  data.courseAccess=[courseEnrollmentRow(data,'s','al')];
  expect(data.batches.every(module=>canOpenModule(data,'s',module))).toBe(false);
 });
 it('shows owned modules and previews other paid options without lesson content',()=>{const data=fixture();expect(teachingModules(data,'s','u').map(m=>m.title)).toEqual(['2027 A/L Theory','2028 A/L Theory']);expect(teachingModules(data,'s','u',true)).toHaveLength(3);const courses=render(<ModuleCards/>);expect(courses).toContain('A/L Japanese');expect(courses).not.toContain('2027 A/L Theory');const html=render(<ModuleCards courseId="al"/>);expect(html).toContain('2027 A/L Theory');expect(html).toContain('2028 A/L Theory');expect(html).toContain('Private batch');expect(html).toContain('View paid option');expect(html).not.toContain('Other batch secret');});
 it('hides inactive teacher course cards and modules while colouring visible cards',()=>{
  const courses=render(<ModuleCards teacher/>,true,undefined,data=>{
   data.courses.push({id:'inactive',title:'Retired course',category:'N4',access:'paid',published:true,active:false});
   data.courses.push({id:'second',title:'Active course',category:'N5',access:'paid',published:true,active:true});
   data.batches.push({id:'retired-module',name:'Retired module',courseId:'inactive',active:true});
  });
  expect(courses).toContain('A/L Japanese');
  expect(courses).toContain('Active course');
  expect(courses).not.toContain('Retired course');
  expect(courses).toContain('data-module-colour="Rose"');
  expect(courses).toContain('data-module-colour="Plum"');
  const modules=render(<ModuleCards teacher courseId="al"/>,true,undefined,data=>{data.batches[1].active=false;data.batches[0].colour='Teal';});
  expect(modules).toContain('2027 A/L Theory');
  expect(modules).toContain('data-module-colour="Teal"');
  expect(modules).not.toContain('2028 A/L Theory');
 });
 it('opens all active modules with a single course enrolment and closes them when paused',()=>{
  const approve=(data:ReturnType<typeof fixture>)=>{data.enrollments=[];data.courseAccess[0].allModules=true;};
  const granted=render(<WeeklyClass/>,false,'/student/course/al',approve);
  expect(granted).toContain('Private batch');
  const paused=render(<WeeklyClass/>,false,'/student/course/al?batch=c',data=>{approve(data);data.courseAccess[0].active=false;});
  expect(paused).toContain('PAID MODULE · TEACHER ASSIGNED');
 });
 it('approves free course membership without creating paid module enrollments or fees',()=>{
  const data=fixture();
  data.users=[{id:'new',displayName:'New Student',phone:'0771234567',registrationCompleted:true,preferredCourseId:'al'}];
  const plan=registrationApproval(data,'new','__new__','al',true);
  expect(plan.find(c=>c.table==='courseAccess')?.row).toMatchObject({studentId:'STU-new',courseId:'al',active:true,allModules:false,membership:true});
  expect(plan.some(c=>['enrollments','feeMonths','payments'].includes(c.table))).toBe(false);
 });
 it('keeps legacy lessons separate from explicitly numbered weeks without changing records',()=>{const lessons=[{id:'new',title:'Third',weekNumber:3},{id:'old-a',title:'First'},{id:'old-b',title:'Second'}];const before=structuredClone(lessons);const groups=weekGroups(lessons);expect(groups.map(g=>[g.number,g.lessons[0].id])).toEqual([[1,'old-a'],[2,'old-b'],[3,'new']]);expect(lessons).toEqual(before);});
 it('shows topics and categories independently from weeks and keeps lesson progress',()=>{
  const data=fixture();
  const groups=weekGroups([{id:'week',title:'Weekly',weekNumber:1},{id:'topic',title:'Essay',weekNumber:1,sectionType:'topic'}]);
  expect(groups).toHaveLength(2);expect(groups.map(g=>g.label)).toEqual(['Week','Topic']);
  const html=render(<WeeklyClass/>,false,undefined,data=>{data.lessons[0].sectionType='topic';data.progress=[{id:'done',uid:'u',lessonId:data.lessons[0].id,complete:true}];});
  expect(html).toContain('Topic 1: Particles');expect(html).toContain('Complete all tasks in Topic');
  expect(html).toContain('Your learning progress');expect(html).not.toContain('Week 1: Particles');
 });
 it('groups multiple recordings into a week and includes shared materials without another batch',()=>{const data=fixture();data.lessons.push({...data.lessons[0],id:'l2'},{id:'shared',courseId:'al',batchId:'',title:'Shared',published:true});const lessons=moduleLessons(data,'al','a','s');expect(lessons.map(l=>l.id)).not.toContain('hidden');expect(lessons.map(l=>l.id)).toContain('shared');expect(weekGroups(lessons)[0].lessons).toHaveLength(2);});
 it('renders weekly resources, notifications and a personal progress tick',()=>{const html=render(<WeeklyClass/>);for(const label of ['2027 A/L Theory','Weekly lessons','Tutes','Announcements','Class schedule','Grammar tute','Complete all tasks in Week'])expect(html).toContain(label);expect(html).toContain('aria-label="Learning progress"');expect(html).not.toContain('Other batch secret');expect(html).not.toContain('One lesson at a time');});
 it('shows a separate module badge and progress from the student’s learning record',()=>{
  const html=render(<WeeklyClass/>,false,undefined,data=>{data.studentLinks=[{id:'u',studentId:'s'}];data.attendance=[{id:'absent',studentId:'s',batchId:'a',date:'2026-12-01',status:'Absent'}];});
  expect(html).toContain('YOUR MODULE JOURNEY');
  expect(html).toContain('aria-label="Badge I: Repeat &amp; retry"');
  expect(html).toContain('aria-label="Module badge progress"');
  expect(html).toContain('Attendance');
  expect(render(<WeeklyClass/>,false,'/student/course/al?batch=c')).not.toContain('YOUR MODULE JOURNEY');
 });
 it('protects a guessed batch URL and preserves previously saved completion',()=>{const locked=render(<WeeklyClass/>,false,'/student/course/al?batch=c');expect(locked).toContain('PAID MODULE · TEACHER ASSIGNED');expect(locked).not.toContain('Other batch secret');const html=render(<WeeklyClass/>,false,undefined,data=>{data.progress=[{id:'u_l1',uid:'u',lessonId:'l1',courseId:'al',complete:true}];});expect(html).toContain('value="2" max="2"');expect(html).toContain('checked=""');});
 it('keeps existing lesson links inside the correct enrolled batch',()=>{const html=render(<WeeklyClass/>,false,'/student/course/al?lesson=second-batch',data=>{data.lessons.push({id:'second-batch',title:'Reading practice',courseId:'al',batchId:'b',weekNumber:2,published:true,notes:'Read the passage'});});expect(html).toContain('2028 A/L Theory</h1>');expect(html).toContain('Week 2: Reading practice');expect(html).not.toContain('Week 1: Particles');const locked=render(<WeeklyClass/>,false,'/student/course/al?lesson=hidden');expect(locked).toContain('PAID MODULE · TEACHER ASSIGNED');expect(locked).not.toContain('Other batch secret');});
 it('provides teacher week tools and class-scoped scheduling',()=>{const html=render(<WeeklyClass teacher/>,true,'/teacher/modules/al?batch=a&tab=schedule');expect(html).toContain('Add week');expect(html).toContain('/teacher/schedule?new=1&amp;batch=a');expect(html).not.toContain('I have completed Week');});
 it('shows bulk lesson selection only to teachers',()=>{const teacher=render(<WeeklyClass teacher/>,true,'/teacher/modules/al?batch=a');expect(teacher).toContain('Select lesson: Particles');expect(teacher).toContain('Copy selected');expect(teacher).toContain('Transfer drafts');expect(teacher).toContain('Delete selected');expect(render(<WeeklyClass/>)).not.toContain('Delete selected');});
 it('marks published categories and lets students see a published category awaiting materials',()=>{
  const teacher=render(<WeeklyClass teacher/>,true,'/teacher/modules/al?batch=a');
  expect(teacher).toContain('>Published</span>');
  expect(teacher).not.toContain('Publish topic &amp; activities');
  const student=render(<WeeklyClass/>,false,'/student/course/al?batch=a',data=>{data.lessons[0].notes='';data.lessons[0].tutes=[];});
  expect(student).toContain('Week 1: Particles');
  expect(student).toContain('Materials will appear here when added.');
 });
 it('previews recordings for the teacher without student progress controls',()=>{const lesson=fixture().lessons[0];expect(render(<LessonMedia lesson={lesson} preview/>,true)).not.toContain('Mark recording complete');expect(render(<LessonMedia lesson={lesson}/>)).toContain('Mark recording complete');});
 it('always shows all 24 Culture topics for teachers and keeps the library out of navigation',()=>{
  const html=render(<WeeklyClass teacher/>,true,'/teacher/modules/al?batch=a',data=>{data.batches[0].cultureSyllabusEdition='2026-11-29';data.lessons[0].sectionType='topic';data.lessons[0].cultureSyllabusTopic=1;});
  expect((html.match(/<summary><span>Topic /g)||[])).toHaveLength(24);
  expect(html).toContain('Topic 24: Revision');expect(html).not.toContain('Culture library');
 });
 it('shows released quizzes and recordings as flat lists while lessons remain grouped',()=>{
  const prepare=(data:ReturnType<typeof fixture>)=>{data.lessons[0].recordingUrl='https://youtu.be/abcdefghijk';data.assignments=[{id:'quiz',courseId:'al',batchId:'a',lessonId:'l1',title:'Published quiz',kind:'form',published:true,releaseAt:0},{id:'draft',courseId:'al',batchId:'a',lessonId:'l1',title:'Hidden draft quiz',kind:'form',published:false}];};
  const quiz=render(<WeeklyClass/>,false,'/student/course/al?batch=a&tab=quizzes',prepare);
  expect(quiz).toContain('Published quiz');expect(quiz).not.toContain('Hidden draft quiz');expect(quiz).not.toContain('weekly-section week-tone');expect(quiz).not.toContain('Expand all');
  const rec=render(<WeeklyClass/>,false,'/student/course/al?batch=a&tab=recordings',prepare);
  expect(rec).toContain('Watch');expect(rec).not.toContain('weekly-section week-tone');
  expect(render(<WeeklyClass/>,false,'/student/course/al?batch=a',prepare)).toContain('weekly-section week-tone');
 });
 it('places only released linked quizzes under their week and labels their section in the quiz tab',()=>{
  const prepare=(data:ReturnType<typeof fixture>)=>{data.assignments=[{id:'ready',courseId:'al',batchId:'a',lessonId:'l1',title:'Particles quiz',kind:'form',published:true,releaseAt:0},{id:'draft',courseId:'al',batchId:'a',lessonId:'l1',title:'Draft quiz',kind:'form',published:false},{id:'unlinked',courseId:'al',batchId:'a',title:'Standalone quiz',kind:'form',published:true,releaseAt:0}];};
  const lessons=render(<WeeklyClass/>,false,'/student/course/al?batch=a',prepare);
  expect(lessons).toContain('Related quizzes');expect(lessons).toContain('Particles quiz');expect(lessons).toContain('Week 1: Particles');
  expect(lessons).not.toContain('Draft quiz');expect(lessons).not.toContain('aria-label="Complete Particles quiz"');
  const quizzes=render(<WeeklyClass/>,false,'/student/course/al?batch=a&tab=quizzes',prepare);
  expect(quizzes).toContain('Quiz · Week 1: Particles');expect(quizzes).toContain('Standalone quiz');
 });
 it('keeps assignment rows in their own tabs and shows only a countdown on the lesson view',()=>{
  const prepare=(data:ReturnType<typeof fixture>)=>{data.assignments=[{id:'quiz',courseId:'al',batchId:'a',title:'Kanji check',kind:'form',published:true,releaseAt:0,deadlineAt:Date.now()+3600000}];};
  const lessons=render(<WeeklyClass/>,false,'/student/course/al?batch=a',prepare);
  expect(lessons).toContain('Next quiz:');
  expect(lessons).toContain('left');
  expect(lessons).not.toContain('Assignments &amp; activities');
  expect(lessons).not.toContain('aria-label="Complete Kanji check"');
  const quizzes=render(<WeeklyClass/>,false,'/student/course/al?batch=a&tab=quizzes',prepare);
  expect(quizzes).toContain('aria-label="Complete Kanji check"');
 });
 it('keeps attendance accessible and limited to the current student',()=>{const html=render(<WeeklyClass/>,false,'/student/course/al?batch=a&tab=attendance',data=>{data.attendance=[{id:'own',studentId:'s',batchId:'a',date:'2026-11-18',status:'Present'},{id:'other',studentId:'someone-else',batchId:'a',date:'2026-11-18',status:'Absent'}];});expect(html).toContain('My attendance');expect(html).toContain('Present');expect(html).not.toContain('>Absent<');});
});
describe('persistent unread class updates',()=>{
 it('remembers reading on any device and reflags an edited announcement',()=>{const data=fixture(),notice=data.announcements[0];expect(noticeRead(data,'u',notice,'announcement')).toBe(false);data.contentReads=[{id:'u_announcement_notice',uid:'u',kind:'announcement',recordId:notice.id,version:noticeVersion(notice,'announcement')}];expect(noticeRead(data,'u',notice,'announcement')).toBe(true);expect(noticeRead(data,'other',notice,'announcement')).toBe(false);expect(noticeRead(data,'u',{...notice,body:'The class time has changed.'},'announcement')).toBe(false);});
 it('does not alert for another student’s class or past timetable entries',()=>{const data=fixture();data.announcements.push({id:'private',batchId:'c'});data.sessions.push({id:'old',batchId:'a',date:'2020-01-01'});expect(studentNotices(data,'s').map(n=>n.row.id)).toEqual(['notice','session']);});
 it('offers a whole-course audience and shows its notice across modules',()=>{
  const data=fixture();data.announcements.push({id:'course-notice',courseId:'al',batchId:'',title:'Course update',body:'All students can see this.'});
  const audience=fieldsFor('announcements',data).find(field=>field.name==='batchId');
  expect(audience?.choices?.({courseId:'al'})?.[0]).toEqual({value:'',label:'Entire course'});
  expect(studentNotices(data,'s').map(n=>n.row.id)).toContain('course-notice');
  const html=render(<WeeklyClass/>,false,'/student/course/al?batch=b&tab=announcements',d=>{d.announcements=data.announcements;});
  expect(html).toContain('Course update');expect(html).not.toContain('Class notice');
 });
 it('notifies only enrolled students of recently released lessons and quizzes',()=>{
  const now=Date.parse('2026-12-01T12:00:00.000Z'),at='2026-12-01T08:00:00.000Z';const data=fixture();
  data.lessons.push({id:'new-recording',courseId:'al',batchId:'a',published:true,recordingUrl:'https://youtu.be/abcdefghijk',publishedAt:at},{id:'other-recording',courseId:'al',batchId:'c',published:true,recordingUrl:'https://youtu.be/abcdefghijk',publishedAt:at},{id:'empty',courseId:'al',batchId:'a',published:true,publishedAt:at});
  data.assignments=[{id:'quiz',courseId:'al',batchId:'a',kind:'form',published:true,releaseAt:0,publishedAt:at},{id:'scheduled',courseId:'al',batchId:'a',kind:'form',published:true,releaseAt:now+86400000,publishedAt:at},{id:'private',courseId:'al',batchId:'c',kind:'form',published:true,releaseAt:0,publishedAt:at}];
  expect(studentNotices(data,'s',now).map(n=>n.row.id)).toEqual(['notice','session','new-recording','quiz']);
  const row=data.assignments[0];data.contentReads=[{id:'u_assignment_quiz',uid:'u',kind:'assignment',recordId:'quiz',version:noticeVersion(row,'assignment')}];
  expect(noticeRead(data,'u',row,'assignment')).toBe(true);
  expect(noticeRead(data,'u',{...row,contentUpdatedAt:'2026-12-01T09:00:00.000Z'},'assignment')).toBe(false);
 });
 it('includes the latest common announcement as one unread community update',()=>{
  const data=fixture();data.settings=[{id:'communityNotices',updatedAt:'2026-12-01T10:00:00.000Z',notices:[{id:'n1',title:'New notes'}]}];
  const notice=studentNotices(data,'s').find(n=>n.kind==='community');expect(notice?.row.id).toBe('communityNotices');
  data.contentReads=[{id:'u_community_communityNotices',uid:'u',kind:'community',recordId:'communityNotices',version:noticeVersion(notice!.row,'community')}];
  expect(noticeRead(data,'u',notice!.row,'community')).toBe(true);
 });
});
