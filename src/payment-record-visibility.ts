import type { Data,Row } from './domain';

/** Deleted students leave the active ledger, but their financial history remains available. */
export function paymentRecordVisibility(data:Data,includeArchived=false){
 const deleted=new Set(data.students.filter(student=>student.deleted).map(student=>student.id));
 const visible=(row:Row)=>includeArchived||!deleted.has(row.studentId);
 return {
  fees:data.feeMonths.filter(visible),
  payments:data.payments.filter(visible),
  claims:data.paymentClaims.filter(visible),
  archivedCount:[...data.feeMonths,...data.payments,...data.paymentClaims].filter(row=>deleted.has(row.studentId)).length,
 };
}
