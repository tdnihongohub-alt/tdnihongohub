import { feeBalance } from './domain';
import type { Row } from './domain';

export type PaymentMonthSummary = {
 month:string;
 feeCount:number;
 billed:number;
 paidTowardFees:number;
 outstanding:number;
 receivedInMonth:number;
};

const validMonth=(value:unknown):value is string=>typeof value==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(value);

export function paymentMonthlySummary(fees:Row[],payments:Row[]):PaymentMonthSummary[]{
 const months=new Map<string,PaymentMonthSummary>();
 const entry=(month:string)=>{
  let row=months.get(month);
  if(!row){row={month,feeCount:0,billed:0,paidTowardFees:0,outstanding:0,receivedInMonth:0};months.set(month,row);}
  return row;
 };
 for(const fee of fees){
  if(!validMonth(fee.month))continue;
  const row=entry(fee.month),balance=feeBalance(fee,payments),amount=Number(fee.amount)||0;
  row.feeCount++;
  row.billed+=amount;
  row.paidTowardFees+=Math.min(amount,balance.paid);
  row.outstanding+=balance.pending;
 }
 for(const payment of payments){
  if(payment.status==='void'||!validMonth(String(payment.paidOn||'').slice(0,7)))continue;
  entry(String(payment.paidOn).slice(0,7)).receivedInMonth+=Number(payment.amount)||0;
 }
 return [...months.values()].sort((a,b)=>b.month.localeCompare(a.month));
}
