import type { Row, Table } from './domain';
import type { UploadScope } from './document-files';

export async function prepareTransferDocuments(changes:{table:Table;row:Row}[],copy:(url:string,scope:UploadScope)=>Promise<string>){
 const prepared:{table:Table;row:Row}[]=[];
 for(const change of changes){
  const row:Row={...change.row};
  if(change.table==='lessons'){
   if(row.resourceUrl)row.resourceUrl=await copy(row.resourceUrl,{kind:'material',lessonId:row.id});
   if(Array.isArray(row.tutes))row.tutes=await Promise.all(row.tutes.map(async(tute:Row)=>({...tute,url:tute.url?await copy(tute.url,{kind:'material',lessonId:row.id}):tute.url})));
  }
  if(change.table==='assignments'&&row.worksheetUrl)row.worksheetUrl=await copy(row.worksheetUrl,{kind:'worksheet',assignmentId:row.id});
  prepared.push({...change,row});
 }
 return prepared;
}
