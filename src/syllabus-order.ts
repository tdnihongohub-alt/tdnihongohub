import type { Row } from './domain';
export function orderedSyllabus(rows:Row[]){return rows.filter(row=>row.inSyllabus===true).map((row,index)=>({row,index})).sort((a,b)=>(Number(a.row.syllabusOrder)||Number(a.row.weekNumber)||a.index+1)-(Number(b.row.syllabusOrder)||Number(b.row.weekNumber)||b.index+1)||a.index-b.index).map(item=>item.row);}
export function moveSyllabus(rows:Row[],id:string,position:number){
 const index=rows.findIndex(row=>row.id===id);if(index<0||!Number.isInteger(position)||position<1||position>rows.length)throw Error('Choose a position within this syllabus.');
 const next=rows.slice();const [row]=next.splice(index,1);next.splice(position-1,0,row);return next;
}
export function applySyllabusOrder(rows:Row[],ids:unknown){
 const order=Array.isArray(ids)?[...new Set(ids.filter((id):id is string=>typeof id==='string'))]:[];
 return orderedSyllabus(rows).sort((a,b)=>{const ai=order.indexOf(a.id),bi=order.indexOf(b.id);return (ai<0?Infinity:ai)-(bi<0?Infinity:bi);});
}
