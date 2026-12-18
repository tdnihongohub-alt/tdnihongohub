import type { Row } from './domain';
import { syllabusCell } from './syllabus-columns';
import type { SyllabusColumn } from './syllabus-columns';

export type SyllabusSort={column:string;direction:'asc'|'desc';thenColumn:string;thenDirection:'asc'|'desc'};
export const defaultSyllabusSort:SyllabusSort={column:'__teaching__',direction:'asc',thenColumn:'',thenDirection:'asc'};
export const syllabusSortKey=(uid:string,courseId:string,batchId:string)=>'td-syllabus-sort-'+JSON.stringify([uid,courseId,batchId]);
export function readSyllabusSort(key:string):Partial<SyllabusSort>{
 try{const value=JSON.parse(localStorage.getItem(key)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}
}
export function sortableSyllabusColumns(columns:SyllabusColumn[]){return columns.filter(column=>column.visible&&column.id!=='lesson');}
export function checkedSyllabusSort(value:Partial<SyllabusSort>,columns:SyllabusColumn[]):SyllabusSort{
 const allowed=new Set(['__teaching__',...sortableSyllabusColumns(columns).map(column=>column.id)]);
 const validColumn=typeof value.column==='string'&&allowed.has(value.column);
 const column=validColumn?value.column!:'__teaching__';
 const thenColumn=column!=='__teaching__'&&typeof value.thenColumn==='string'&&value.thenColumn!=='__teaching__'&&value.thenColumn!==column&&allowed.has(value.thenColumn)?value.thenColumn:'';
 return {column,direction:validColumn&&value.direction==='desc'?'desc':'asc',thenColumn,thenDirection:value.thenDirection==='desc'?'desc':'asc'};
}
const collator=new Intl.Collator(['ja','si','en'],{numeric:true,sensitivity:'base'});
const statusOrder:Record<string,number>={todo:0,progress:1,done:2};
function cellValue(row:Row,column:string,config:Row,positions:Map<string,number>):string|number{
 if(column==='__teaching__'||column==='number')return positions.get(row.id)??Number.MAX_SAFE_INTEGER;
 if(column==='topic')return String(row.title||'').normalize('NFKC').trim();
 if(column==='reading')return String(row.syllabusReading||'').normalize('NFKC').trim();
 if(column==='meaning')return String(row.syllabusMeaning||row.syllabusMeaningEnglish||'').normalize('NFKC').trim();
 if(column==='status')return statusOrder[config.statuses?.[row.id]]??0;
 return syllabusCell(row,column,config).normalize('NFKC').trim();
}
function compareCells(a:string|number,b:string|number,direction:'asc'|'desc'){
 // Unfilled cells stay at the bottom in both directions.
 if(a===''||b==='')return a===''?(b===''?0:1):-1;
 const numeric=(value:string|number)=>typeof value==='number'||/^[+-]?\d+(?:\.\d+)?$/.test(value);
 const result=numeric(a)&&numeric(b)?Number(a)-Number(b):collator.compare(String(a),String(b));
 return direction==='desc'?-result:result;
}
export function sortSyllabusRows(rows:Row[],teachingRows:Row[],config:Row,sort:SyllabusSort){
 const positions=new Map(teachingRows.map((row,index)=>[row.id,index]));
 return rows.map((row,index)=>({row,index})).sort((a,b)=>{
  const first=compareCells(cellValue(a.row,sort.column,config,positions),cellValue(b.row,sort.column,config,positions),sort.direction);
  const second=sort.thenColumn?compareCells(cellValue(a.row,sort.thenColumn,config,positions),cellValue(b.row,sort.thenColumn,config,positions),sort.thenDirection):0;
  return first||second||(positions.get(a.row.id)??a.index)-(positions.get(b.row.id)??b.index)||a.index-b.index;
 }).map(item=>item.row);
}
