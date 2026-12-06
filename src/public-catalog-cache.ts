import type { Row } from './domain';
import { publicLessons } from './brand';
import { publishedCourseSnapshot } from './published-course-snapshot';
import type { HostedLearning } from './hosted-learning';

export type PublicCacheTable='courses'|'batches'|'lessons';
const key=(table:PublicCacheTable)=>`td-nihongo-public-catalog-${table==='batches'?'v1':'v2'}:${table}`;
const publicCourseFields=['id','title','category','access','monthlyFee','published','active','deleted','description','outcomes','format','examDate','examQuote','squadKey','approvalRequired','updatedAt'];
export function publicCourseRows(rows:Row[]){return rows.filter(row=>publicRow('courses',row)).map(row=>Object.fromEntries(publicCourseFields.filter(field=>row[field]!==undefined).map(field=>[field,row[field]])) as Row);}

function publicRow(table:PublicCacheTable,row:unknown):row is Row{
 if(!row||typeof row!=='object')return false;
 const item=row as Row;
 if(typeof item.id!=='string'||!item.id||item.deleted)return false;
 if(table==='courses')return item.published===true&&item.active!==false&&!item.retiredAt&&typeof item.title==='string';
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
 try{localStorage.setItem(key(table),JSON.stringify(table==='courses'?publicCourseRows(rows):rows.filter(row=>publicRow(table,row))));localStorage.setItem(key(table)+':savedAt',new Date().toISOString());}catch{/* The live catalog remains usable for this visit. */}
}

/** A complete course list replaces older lists, so removed courses cannot return during an outage. */
export function fallbackPublicRows(table:PublicCacheTable,hosted:HostedLearning|null):Row[]{
 const cached=cachedPublicRows(table);
 if(table==='courses'&&hosted?.coursesComplete){
  let savedAt=0;try{savedAt=Date.parse(localStorage.getItem(key(table)+':savedAt')||'')||0;}catch{/* Use the hosted list. */}
  return savedAt>Date.parse(hosted.publishedAt)?cached:publicCourseRows(hosted.courses);
 }
 const combined=table==='courses'?[...(hosted?.[table]||[]),...cached]:[...cached,...(hosted?.[table]||[])];
 return [...new Map(combined.map(row=>[row.id,row])).values()];
}
