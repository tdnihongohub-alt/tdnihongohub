import { useEffect,useState } from 'react';
import { useApp } from './store';
import type { Row } from './domain';
import { uid } from './domain';
import { syllabusConfig,syllabusConfigId } from './syllabus-management';
export function useSyllabusManagement(courseId:string,batchId:string){
 const {data,identity,batch}=useApp(),id=syllabusConfigId(courseId,batchId);
 const [recent,setRecent]=useState<Row|null>(null),[cached,setCached]=useState<Row|null>(()=>{try{return JSON.parse(localStorage.getItem('td-'+id)||'null');}catch{return null;}});
 useEffect(()=>{setRecent(null);try{setCached(JSON.parse(localStorage.getItem('td-'+id)||'null'));}catch{setCached(null);}},[id]);
 const live=data.settings.find(row=>row.id===id);
 useEffect(()=>{if(live)try{const current=syllabusConfig(data.settings,courseId,batchId);localStorage.setItem('td-'+id,JSON.stringify(current));setCached(current);}catch{}},[live,courseId,batchId]);
 const config=recent?.id===id?recent:syllabusConfig([...data.settings,...(!live&&cached?.id===id?[cached]:[])],courseId,batchId);
 async function update(next:Row,action:string){
  if(!identity?.teacher||next.id!==id)throw Error('Teacher access is required.');
  await batch([{table:'settings',row:next},{table:'audit',row:{id:uid('SYLLABUS-'),action,courseId,batchId,actor:identity.uid,at:new Date().toISOString(),before:config,after:next}},{table:'settings',row:{id:'learningRevision',revision:uid('REV-')}}]);
  try{localStorage.setItem('td-'+id,JSON.stringify(next));}catch{}setRecent(next);
 }
 return {config,update};
}
