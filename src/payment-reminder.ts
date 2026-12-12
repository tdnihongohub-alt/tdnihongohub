import { feeBalance } from './domain';
import type { Data,Row } from './domain';
import { policyDate,validPolicyDate } from './student-access-policy';

export type OverdueFee={fee:Row;remaining:number;claimPending:boolean};

/** Remind after the first two weeks of the fee month and after its actual due date. */
export function overdueStudentFees(data:Data,studentId:string,now=Date.now()):OverdueFee[]{
 const date=policyDate(now);
 if(!studentId||!data.students.some(student=>student.id===studentId&&!student.deleted&&student.active))return [];
 return data.feeMonths.filter(fee=>fee.studentId===studentId&&/^\d{4}-(0[1-9]|1[0-2])$/.test(String(fee.month||''))&&`${fee.month}-15`<=date&&(!validPolicyDate(fee.dueDate)||fee.dueDate<date)).map(fee=>({
  fee,
  remaining:feeBalance(fee,data.payments).pending,
  claimPending:data.paymentClaims.some(claim=>claim.studentId===studentId&&claim.batchId===fee.batchId&&claim.month===fee.month&&!['confirmed','rejected'].includes(claim.status)),
 })).filter(item=>item.remaining>0).sort((a,b)=>a.fee.month.localeCompare(b.fee.month));
}
