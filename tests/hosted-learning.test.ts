import { afterEach,describe,it,expect,vi } from 'vitest';
import { emptyData } from '../src/domain';
import { publicLearningExport } from '../scripts/public-learning-export';
import { hostedScope,hostedRecord,readHostedLearning,resetHostedLearning } from '../src/hosted-learning';
import { loadSharedCopy } from '../src/shared-offline';

function fixture(){
 const data=emptyData();
 data.courses=[{id:'c',title:'Free course',active:true,published:true,access:'free',teacherNotes:'SECRET'}];
 data.batches=[{id:'free',courseId:'c',name:'Free',active:true,access:'free',monthlyFee:0},{id:'paid',courseId:'c',name:'Paid',active:true,access:'paid',monthlyFee:100}];
 data.lessons=[{id:'l',courseId:'c',batchId:'free',title:'Published lesson',published:true,visibility:'members',notes:'Public note',access:'paid',monthlyFee:0,hasManagedNotes:true,teacherNotes:'SECRET'},
  {id:'private',courseId:'c',batchId:'paid',title:'PRIVATE TITLE',published:true,publicShare:true,notes:'PRIVATE BODY'},
  {id:'draft',courseId:'c',batchId:'free',title:'DRAFT TITLE',published:false}];
 data.assignments=[{id:'q',courseId:'c',batchId:'free',lessonId:'l',kind:'form',responseMode:'questions',published:true,releaseAt:0,title:'Public quiz',autoGrade:true,formQuestions:[{id:'one',label:'一',type:'choice',required:true,options:['いち','に'],correctOption:0,internalComment:'SECRET'}]},
  {id:'multi',courseId:'c',batchId:'__multiple__',batchIds:['paid','free'],lessonId:'l',kind:'form',published:true,releaseAt:0,title:'Multiple modules',formQuestions:[{id:'one',type:'choice',options:['a','b']}]},
  {id:'private-q',courseId:'c',batchId:'paid',kind:'form',published:true,publicShare:true,releaseAt:0,title:'PRIVATE QUIZ',formQuestions:[{id:'one',type:'choice',options:['a','b']}]},
  {id:'future',courseId:'c',batchId:'free',kind:'form',published:true,releaseAt:4102444800000,title:'FUTURE TITLE',formQuestions:[]}];
 data.lessonNotes=[{id:'l',body:'Paragraph 1\n\nParagraph 2',published:true,releaseAt:0,internalComment:'SECRET'}];
 data.students=[{id:'student',email:'PRIVATE@EXAMPLE.TEST'}];
 return data;
}
afterEach(()=>{vi.unstubAllGlobals();resetHostedLearning();});
describe('Hosting delivery independent of Firestore quota',()=>{
 it('exports current public course cards with a complete-list marker while keeping paid content private',()=>{
  const data=fixture();data.courses.push({id:'paid-course',title:'Public paid option',active:true,published:true,access:'paid',monthlyFee:5000,teacherNotes:'SECRET'}, {id:'archived',title:'ARCHIVED',active:false,published:true},{id:'unpublished',title:'UNPUBLISHED',active:true,published:false});
  data.batches.push({id:'private-module',courseId:'paid-course',active:true,access:'paid'});
  data.lessons.push({id:'paid-body',courseId:'paid-course',batchId:'private-module',title:'PAID BODY',published:true});
  const exported=publicLearningExport(data);
  expect(exported.coursesComplete).toBe(true);
  expect(exported.courses.map(course=>course.id)).toEqual(['c','paid-course']);
  expect(JSON.stringify(exported)).not.toMatch(/SECRET|ARCHIVED|UNPUBLISHED|PAID BODY/);
 });
 it('exports only published free content, never paid content, personal data or teacher metadata',()=>{
  const exported=publicLearningExport(fixture());
  expect(exported.lessons.map(l=>l.id)).toEqual(['l']);
  expect(exported.assignments.map(a=>a.id)).toEqual(['q','multi']);
  expect(exported.batches.map(b=>b.id)).toEqual(['free']);
  expect(exported.lessonNotes[0].body).toContain('\n\n');
  expect(JSON.stringify(exported)).not.toMatch(/SECRET|PRIVATE|DRAFT|FUTURE/);
  expect(hostedRecord(exported,'quiz','q')?.publicFree).toBe(true);
  expect(hostedRecord(exported,'lesson','private')).toBeNull();
  expect(hostedScope(exported,'c','free').assignments.map(a=>a.id)).toEqual(['q','multi']);
  expect(hostedScope(exported,'c','paid').lessons).toEqual([]);
 });
 it('opens a previously unvisited quiz anonymously from Hosting when Firestore rejects reads',async()=>{
  const exported=publicLearningExport(fixture());
  const request=vi.fn().mockResolvedValue({ok:true,json:async()=>exported});vi.stubGlobal('fetch',request);
  vi.stubGlobal('localStorage',{getItem:()=>null});
  const live=await loadSharedCopy('quiz','q',async()=>{throw {code:'resource-exhausted'};},undefined,true);
  expect(live.copy?.record.formQuestions[0].correctOption).toBe(0);
  expect(live.copy?.record.title).toBe('Public quiz');
  expect(request).toHaveBeenCalledWith('/published-learning/catalog.json',{cache:'no-cache'});
 });
 it('uses the hosted offline copy for a new lesson link and preserves its notes',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>publicLearningExport(fixture())}));
  vi.stubGlobal('localStorage',{getItem:()=>null});const backend=vi.fn();
  const offline=await loadSharedCopy('lesson','l',backend,undefined,false);
  expect(backend).not.toHaveBeenCalled();expect(offline.copy?.note?.body).toContain('Paragraph 1\n\nParagraph 2');
 });
 it('honours a live permission denial instead of restoring an older public copy',async()=>{
  const request=vi.fn();vi.stubGlobal('fetch',request);vi.stubGlobal('localStorage',{removeItem:vi.fn()});
  expect((await loadSharedCopy('quiz','q',async()=>{throw {code:'permission-denied'};},undefined,true)).copy).toBeNull();
  expect(request).not.toHaveBeenCalled();
 });
 it('rejects an HTML fallback or malformed catalog and shares a single catalog request',async()=>{
  const request=vi.fn().mockResolvedValue({ok:true,json:async()=>({private:'Not a public export'})});vi.stubGlobal('fetch',request);
  expect(await readHostedLearning()).toBeNull();expect(await readHostedLearning()).toBeNull();expect(request).toHaveBeenCalledOnce();
 });
});
