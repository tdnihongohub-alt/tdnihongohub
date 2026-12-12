import { useEffect,useState } from 'react';
import { useApp } from './store';
import type { Row } from './domain';

// Only these two public resource lists are cached; student and teacher records are excluded.
export function usePublicPracticeLibrary<T extends Row>(id:'interviewQuestions'|'irodoriLibrary'){
 const {data,identity,save}=useApp();
 const cacheKey='td-public-practice-'+id;
 const [cached,setCached]=useState<T|undefined>(()=>{try{return JSON.parse(localStorage.getItem(cacheKey)||'null')||undefined;}catch{return undefined;}});
 const live=data.settings.find(row=>row.id===id) as T|undefined;
 useEffect(()=>{if(!live)return;setCached(live);try{localStorage.setItem(cacheKey,JSON.stringify(live));}catch{/* The current visit remains usable. */}},[live,cacheKey]);
 async function update(row:T){
  if(!identity?.teacher)throw Error('Teacher access required.');
  await save('settings',row);setCached(row);
  try{localStorage.setItem(cacheKey,JSON.stringify(row));}catch{/* Saving to Firebase already succeeded. */}
 }
 return {row:cached||live,update};
}
