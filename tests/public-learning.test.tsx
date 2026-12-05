import React from 'react';
import { describe,it,expect,vi,afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter,Route,Routes } from 'react-router-dom';
import { emptyData } from '../src/domain';
import { AppContext } from '../src/store';
import { isPublicCourse,isPublicLearning,isPublicModule } from '../src/public-learning-access';
import { PublicCourseLearning } from '../src/PublicCourseLearning';
import { populatedModuleTabs } from '../src/module-tabs';
import { learningTasks } from '../src/learning-tasks';
import { canOpenModule } from '../src/course-enrollment';
import { LearningReward,LearningSoundToggle,playLearningSuccess } from '../src/LearningReward';
import { readSharedCopy } from '../src/shared-offline';

function fixture(){const data=emptyData();data.courses=[{id:'al',title:'AL Squad',access:'free',published:true,active:true}];data.batches=[{id:'free',name:'Free Kanji',courseId:'al',access:'free',monthlyFee:0,active:true},{id:'paid',name:'Theory class',courseId:'al',access:'paid',monthlyFee:5000,active:true}];data.lessons=[{id:'free-lesson',title:'Numbers',courseId:'al',batchId:'free',published:true,notes:'一 二 三'},{id:'paid-lesson',title:'Private paid lesson',courseId:'al',batchId:'paid',published:true,publicShare:true,notes:'Paid content'}];return data;}
afterEach(()=>vi.unstubAllGlobals());
describe('public free learning and mandatory paid approval',()=>{
 it('opens published free modules without accounts, saving a course or approval',()=>{const data=fixture();data.courses[0].approvalRequired=true;expect(isPublicCourse(data.courses[0])).toBe(true);expect(isPublicModule(data,data.batches[0])).toBe(true);expect(isPublicLearning(data,data.lessons[0])).toBe(true);expect(canOpenModule(data,'',data.batches[0])).toBe(true);});
 it('keeps paid modules locked regardless of a publicShare flag or free-course membership',()=>{const data=fixture();expect(isPublicLearning(data,data.lessons[1])).toBe(false);expect(canOpenModule(data,'',data.batches[1])).toBe(false);data.students=[{id:'s',active:true}];data.courseAccess=[{id:'s_al',studentId:'s',courseId:'al',active:true,membership:true}];expect(canOpenModule(data,'s',data.batches[1])).toBe(false);data.enrollments=[{id:'s_paid',studentId:'s',batchId:'paid',status:'active'}];expect(canOpenModule(data,'s',data.batches[1])).toBe(true);data.enrollments[0].status='suspended';expect(canOpenModule(data,'s',data.batches[1])).toBe(false);});
 it('does not mistake a fee-bearing, inactive or unpublished module/course for free content',()=>{const data=fixture();data.batches[0].monthlyFee=1;expect(isPublicLearning(data,data.lessons[0])).toBe(false);data.batches[0].monthlyFee=0;data.courses[0].published=false;expect(isPublicLearning(data,data.lessons[0])).toBe(false);data.courses[0].published=true;data.batches[0].active=false;expect(isPublicLearning(data,data.lessons[0])).toBe(false);});
 it('shows free lessons directly and offers sign-in only for locked paid content',()=>{const data=fixture(),render=(module:string)=>renderToStaticMarkup(<AppContext.Provider value={{data,demo:true,identity:null,loading:false} as any}><MemoryRouter initialEntries={['/courses/al/learn?module='+module]}><Routes><Route path="/courses/:id/learn" element={<PublicCourseLearning/>}/></Routes></MemoryRouter></AppContext.Provider>);const free=render('free');expect(free).toContain('/share/lesson/free-lesson');expect(free).toContain('No sign-in or enrolment needed');expect(free).not.toContain('Paid content');const paid=render('paid');expect(paid).toContain('Sign in for paid learning');expect(paid).not.toContain('/share/lesson/paid-lesson');});
 it('does not reuse copies saved before the stricter paid-link policy',()=>{vi.stubGlobal('localStorage',{getItem:(key:string)=>key.startsWith('td-shared-offline-v1:')?JSON.stringify({record:{...fixture().lessons[1]},savedAt:Date.now()}):null});expect(readSharedCopy('lesson','paid-lesson')).toBeNull();});
});
describe('focused student navigation and rewards',()=>{
 it('shows only tabs with published tasks and hides empty tabs',()=>{const data=fixture(),tasks=learningTasks(data,'al','free','');const tabs=populatedModuleTabs(data,'al','free',data.lessons.slice(0,1),tasks,'');expect(tabs).toEqual(['weeks','tutes']);data.assignments=[{id:'quiz',title:'Quiz',kind:'form',courseId:'al',batchId:'free',published:true,releaseAt:0}];expect(populatedModuleTabs(data,'al','free',data.lessons.slice(0,1),learningTasks(data,'al','free',''),'')).toContain('quizzes');});
 it('uses text celebrations plus a user-controlled mute option without depending on audio',()=>{expect(renderToStaticMarkup(<LearningReward message="Correct answer!"/>)).toContain('Correct answer!');expect(renderToStaticMarkup(<LearningSoundToggle/>)).toContain('learning sounds');vi.stubGlobal('localStorage',{getItem:()=> 'off'});vi.stubGlobal('window',{AudioContext:vi.fn()});playLearningSuccess();expect(window.AudioContext).not.toHaveBeenCalled();});
});
