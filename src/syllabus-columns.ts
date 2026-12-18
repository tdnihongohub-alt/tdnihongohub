import type { Data,Row,Table } from './domain';
import { syllabusConfig,syllabusConfigId } from './syllabus-management';
export type SyllabusColumn={id:string;label:string;visible:boolean};
export const defaultSyllabusColumns:SyllabusColumn[]=[{id:'number',label:'#',visible:true},{id:'topic',label:'Topic / pattern',visible:true},{id:'reading',label:'Hiragana',visible:true},{id:'meaning',label:'Meaning',visible:true},{id:'custom-textbook',label:'Textbook syllabus',visible:true},{id:'custom-class',label:'Class syllabus',visible:true},{id:'custom-order',label:'Teaching order',visible:true},{id:'status',label:'Class coverage',visible:true},{id:'lesson',label:'Lesson',visible:true}];
export const teachingStatuses={todo:'Yet to do',progress:'In progress',done:'Covered in class'};
export function syllabusColumns(config:Row):SyllabusColumn[]{return Array.isArray(config.columns)?config.columns:defaultSyllabusColumns;}
export function syllabusCell(row:Row,column:string,config:Row):string{
 const cells=config.cells?.[row.id];
 return String(cells&&Object.hasOwn(cells,column)?cells[column]??'':row.syllabusCells?.[column]??'');
}
export function checkedSyllabusColumns(columns:SyllabusColumn[]){
 if(!columns.length||columns.length>24)throw Error('Choose between 1 and 24 columns.');
 if(new Set(columns.map(c=>c.id)).size!==columns.length||new Set(columns.map(c=>c.label.trim().toLocaleLowerCase())).size!==columns.length)throw Error('Give each column a different name.');
 if(!columns.some(c=>c.id==='topic'&&c.visible))throw Error('Keep the Topic column visible.');
 if(columns.some(c=>!c.label.trim()||c.label.trim().length>60||!/^([a-z]+|custom-[\w-]+)$/.test(c.id)))throw Error('Use a column name up to 60 characters.');
 return columns.map(c=>({...c,label:c.label.trim()}));
}
export function syllabusGridChange(config:Row,topicIds:string[],values:Record<string,string>,status?:string):Row{
 if(status&&!Object.hasOwn(teachingStatuses,status))throw Error('Choose a class coverage status.');
 const custom=new Set(syllabusColumns(config).filter(c=>c.id.startsWith('custom-')).map(c=>c.id));
 if(Object.entries(values).some(([id,value])=>!custom.has(id)||typeof value!=='string'||value.length>200))throw Error('Use up to 200 characters per custom cell.');
 const cells={...config.cells},statuses={...config.statuses};
 for(const id of topicIds){cells[id]={...cells[id],...values};if(status)statuses[id]=status;}
 const next={...config,cells,statuses,updatedAt:new Date().toISOString()};
 if(new TextEncoder().encode(JSON.stringify(next)).length>650000)throw Error('This syllabus is large. Split it into separate modules before adding more columns.');
 return next;
}

export function copiedSyllabusGrid(data:Data,sourceCourseId:string,sourceBatchId:string,changes:{table:Table;row:Row}[]):{table:Table;row:Row}[]{
 const source=syllabusConfig(data.settings,sourceCourseId,sourceBatchId),copies=changes.filter(c=>c.table==='lessons'&&c.row.inSyllabus&&c.row.copiedFrom).map(c=>c.row);
 const result:{table:Table;row:Row}[]=[],scopes=[...new Set(copies.map(row=>JSON.stringify([row.courseId,row.batchId||''])))];
 for(const scope of scopes){
  const [courseId,batchId]=JSON.parse(scope),target=syllabusConfig(data.settings,courseId,batchId),columns=syllabusColumns(Array.isArray(target.columns)?target:source).map(c=>({...c}));
  for(const column of syllabusColumns(source))if(!columns.some(c=>c.id===column.id))columns.push({...column});
  const cells={...target.cells},statuses={...target.statuses};
  for(const copy of copies.filter(row=>row.courseId===courseId&&(row.batchId||'')===batchId)){
   if(source.cells?.[copy.copiedFrom])cells[copy.id]={...source.cells[copy.copiedFrom]};
   // A new class has not covered a copied topic yet.
   statuses[copy.id]='todo';
  }
  const next={...target,id:syllabusConfigId(courseId,batchId),columns:checkedSyllabusColumns(columns),cells,statuses,updatedAt:new Date().toISOString()};
  if(new TextEncoder().encode(JSON.stringify(next)).length>650000)throw Error('The destination syllabus is too large. Copy fewer topics.');
  result.push({table:'settings',row:next});
 }
 return result;
}
