import { paymentMonthlySummary } from './payment-monthly-summary';
import { lkr, readable } from './domain';
import type { Row } from './domain';
import { Empty, Panel } from './ui';

export function PaymentMonthOverview({fees,payments,onSelect}:{fees:Row[];payments:Row[];onSelect:(month:string)=>void}){
 const months=paymentMonthlySummary(fees,payments);
 return <Panel className="section-gap" title="Monthly fee balance" description="Each row shows fees for that month: amount charged, confirmed payments applied to it, and what is still due. Payments made later remain with the original fee month.">
  {months.some(row=>row.feeCount>0)?<div className="table-wrap"><table><thead><tr><th>Fee month</th><th>Charged</th><th>Paid</th><th>Still due</th><th/></tr></thead><tbody>
   {months.filter(row=>row.feeCount>0).map(row=><tr key={row.month}><td><strong>{readable(row.month)}</strong></td><td>{lkr(row.billed)}</td><td>{lkr(row.paidTowardFees)}</td><td>{lkr(row.outstanding)}</td><td><button className="button small" onClick={()=>onSelect(row.month)}>View details</button></td></tr>)}
  </tbody></table></div>:<Empty title="No monthly payment details yet">Prepared fees and recorded payments will appear here by month.</Empty>}
 </Panel>;
}
