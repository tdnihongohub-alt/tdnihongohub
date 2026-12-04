import { paymentMonthlySummary } from './payment-monthly-summary';
import { lkr, readable } from './domain';
import type { Row } from './domain';
import { Empty, Panel } from './ui';

export function PaymentMonthOverview({fees,payments,onSelect}:{fees:Row[];payments:Row[];onSelect:(month:string)=>void}){
 const months=paymentMonthlySummary(fees,payments);
 return <Panel className="section-gap" title="Month-by-month payments" description="Billed, paid and outstanding belong to the fee month. Received uses the actual payment date.">
  {months.length?<div className="table-wrap"><table><thead><tr><th>Month</th><th>Fee records</th><th>Billed</th><th>Paid toward fees</th><th>Outstanding</th><th>Received that month</th><th/></tr></thead><tbody>
   {months.map(row=><tr key={row.month}><td><strong>{readable(row.month)}</strong></td><td>{row.feeCount}</td><td>{lkr(row.billed)}</td><td>{lkr(row.paidTowardFees)}</td><td>{lkr(row.outstanding)}</td><td>{lkr(row.receivedInMonth)}</td><td><button className="button small" onClick={()=>onSelect(row.month)}>View details</button></td></tr>)}
  </tbody></table></div>:<Empty title="No monthly payment details yet">Prepared fees and recorded payments will appear here by month.</Empty>}
 </Panel>;
}
