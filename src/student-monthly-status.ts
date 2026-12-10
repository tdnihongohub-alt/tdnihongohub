import { feeBalance } from './domain';
import type { Data } from './domain';

export function studentMonthlyStatus(data:Data,studentId:string,month:string){
 const attendance=data.attendance.filter(row=>row.studentId===studentId&&String(row.date||'').startsWith(month));
 const fees=data.feeMonths.filter(row=>row.studentId===studentId&&row.month===month);
 const ids=[...new Set([...attendance.map(row=>row.batchId),...fees.map(row=>row.batchId)])];
 return ids.map(batchId=>{
  const marked=attendance.filter(row=>row.batchId===batchId);
  const billed=fees.filter(row=>row.batchId===batchId);
  const total=billed.reduce((sum,row)=>sum+Number(row.amount||0),0);
  const paid=billed.reduce((sum,row)=>sum+feeBalance(row,data.payments.filter(payment=>payment.studentId===studentId)).paid,0);
  return {batchId,present:marked.filter(row=>row.status==='Present').length,late:marked.filter(row=>row.status==='Late').length,absent:marked.filter(row=>row.status==='Absent').length,classes:marked.length,feeCount:billed.length,total,paid,remaining:Math.max(0,total-paid),pendingClaims:data.paymentClaims.filter(row=>row.studentId===studentId&&row.batchId===batchId&&row.month===month&&!['confirmed','rejected'].includes(row.status)).length};
 });
}
