import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,expect,it } from 'vitest';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
import { StudentPerformanceRecord } from '../src/StudentPerformanceRecord';

describe('teacher student performance record',()=>{
 it('shows per-module badge results only to the teacher',()=>{
  const data=emptyData(),student={id:'s',fullName:'Aiko',active:true};
  data.students=[student];data.courses=[{id:'al',title:'A/L',access:'free',published:true,active:true}];
  data.batches=[{id:'paper',courseId:'al',name:'Paper class',access:'paid',active:true}];
  data.enrollments=[{id:'s-paper',studentId:'s',courseId:'al',batchId:'paper',status:'active'}];
  data.lessons=[{id:'l',courseId:'al',batchId:'paper',title:'Lesson',published:true,notes:'Read this'}];
  const context={data,identity:{uid:'teacher',teacher:true,verified:true}} as any;
  const html=renderToStaticMarkup(<AppContext.Provider value={context}><StudentPerformanceRecord student={student}/></AppContext.Provider>);
  expect(html).toContain('Module performance');expect(html).toContain('Paper class');expect(html).toContain('Paid module');expect(html).toContain('Badge I');expect(html).toContain('Export');
  expect(renderToStaticMarkup(<AppContext.Provider value={{...context,identity:{uid:'s',teacher:false,verified:true}}}><StudentPerformanceRecord student={student}/></AppContext.Provider>)).toBe('');
 });
});
