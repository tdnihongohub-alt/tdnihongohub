import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PaidModuleAssignment } from '../src/PaidModuleAssignment';
import { emptyData, key } from '../src/domain';
import { AppContext } from '../src/store';

describe('teacher module enrolment',()=>{
 it('shows an always-visible module selector and multiple paid memberships',()=>{
  const data=emptyData();
  const student={id:'s',fullName:'Learner',active:true};
  data.students=[student];
  data.courses=[{id:'al',title:'A/L Squad',access:'free',active:true,published:true}];
  data.batches=[{id:'culture',name:'Culture',courseId:'al',access:'free',active:true},{id:'theory',name:'Theory',courseId:'al',access:'paid',monthlyFee:5000,active:true},{id:'paper',name:'Paper',courseId:'al',access:'paid',monthlyFee:5000,active:true}];
  const render=()=>renderToStaticMarkup(<AppContext.Provider value={{data,enroll:async()=>{},notify:()=>{}} as any}><PaidModuleAssignment student={student}/></AppContext.Provider>);
  expect(render()).toContain('Module enrolment');
  expect(render()).toContain('Paid module *');
  expect(render()).toContain('Assign paid module');
  expect(render()).not.toContain('Culture</option>');
  data.enrollments=[{id:key('s','theory'),studentId:'s',courseId:'al',batchId:'theory',status:'active'},{id:key('s','paper'),studentId:'s',courseId:'al',batchId:'paper',status:'active'}];
  expect(render()).toContain('Paid modules with access (2)');
  expect(render()).toContain('Theory');
  expect(render()).toContain('Paper');
  expect(render()).toContain('aria-label="Remove Theory membership"');
  expect(render()).toContain('aria-label="Remove Paper membership"');
  expect(render()).toContain('Remove this module');
  expect(render()).toContain('module-membership-remove');
 });
});
