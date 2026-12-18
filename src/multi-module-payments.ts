import { paymentCorrectionChanges } from './payment-corrections';
import type { Data, Row } from './domain';

export type PaymentAllocation={batchId:string;amount:number};
export function multiModulePaymentChanges(data:Data,common:Record<string,any>,allocations:PaymentAllocation[],groupId:string){
 if(!allocations.length)throw Error('Select at least one enrolled paid module.');
 if(allocations.length>90)throw Error('Record up to 90 modules together.');
 if(new Set(allocations.map(a=>a.batchId)).size!==allocations.length)throw Error('Select each module only once.');
 if(data.payments.some(p=>p.paymentGroupId===groupId))throw Error('This payment has already been recorded. Close this form and check Payment history.');
 // Validate every allocation before the caller commits one database batch.
 return allocations.flatMap(allocation=>paymentCorrectionChanges(data,{...common,id:`${groupId}_${allocation.batchId}`,batchId:allocation.batchId,amount:allocation.amount,paymentGroupId:groupId} as Row));
}
