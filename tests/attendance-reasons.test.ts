import { describe,expect,it } from 'vitest';
import { attendanceChanges } from '../src/attendance-reasons';
import { emptyData } from '../src/domain';

describe('attendance absence reasons',()=>{
 it('records a reason without removing existing attendance metadata',()=>{
  const data=emptyData();
  data.attendance=[{id:'old',studentId:'s',batchId:'module',date:'2026-12-10',status:'Present',teacherReview:'keep'}];
  const [change]=attendanceChanges(data,[{id:'s'}],'module','2026-12-10',{s:'Absent'},{s:'  Family appointment  '});
  expect(change.row).toMatchObject({id:'old',status:'Absent',absenceReason:'Family appointment',teacherReview:'keep'});
 });
 it('keeps an existing reason when editing the date and clears it after a status change',()=>{
  const data=emptyData();
  data.attendance=[{id:'old',studentId:'s',batchId:'module',date:'2026-12-10',status:'Absent',absenceReason:'Illness'}];
  expect(attendanceChanges(data,[{id:'s'}],'module','2026-12-10',{},{} )[0].row.absenceReason).toBe('Illness');
  expect(attendanceChanges(data,[{id:'s'}],'module','2026-12-10',{s:'Present'},{} )[0].row.absenceReason).toBe('');
 });
});
