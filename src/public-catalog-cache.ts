import type { Row } from './domain';
import { publicLessons } from './brand';
import { publishedCourseSnapshot } from './published-course-snapshot';

export type PublicCacheTable='courses'|'batches'|'lessons';
const key=(table:PublicCacheTable)=>`td-nihongo-public-catalog-${table==='lessons'?'v2':'v1'}:${table}`;

function publicRow(table:PublicCacheTable,row:unknown):row is Row{
 if(!row||typeof row!=='object')return false;
 const item=row as Row;
 if(typeof item.id!=='string'||!item.id||item.deleted)return false;
 if(table==='courses')return item.published===true&&typeof item.title==='string';
 if(table==='batches')return item.active===true&&typeof item.courseId==='string';
 return item.published===true&&item.visibility==='public'&&!item.batchId&&typeof item.title==='string';
}

export function cachedPublicRows(table:PublicCacheTable):Row[]{
 const builtIn=()=>table==='courses'?publishedCourseSnapshot.map(row=>({...row})):table==='lessons'?publicLessons.map(row=>({...row})):[];
 try{
  const raw=localStorage.getItem(key(table));
  if(raw===null)return builtIn();
  const saved=JSON.parse(raw);
  return Array.isArray(saved)?saved.filter(row=>publicRow(table,row)):[];
 }catch{return builtIn();}
}

export function rememberPublicRows(table:PublicCacheTable,rows:Row[]){
 try{localStorage.setItem(key(table),JSON.stringify(rows.filter(row=>publicRow(table,row))));}catch{/* The live catalog remains usable for this visit. */}
}
