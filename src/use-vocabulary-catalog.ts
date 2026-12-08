import { useEffect,useMemo,useState } from 'react';
import type { Row } from './domain';
import { useApp } from './store';
import { cacheCatalogRecords,readCatalogCache } from './vocabulary-catalog';
import type { VocabularyCatalogRecord } from './vocabulary-catalog';

/** Public edits remain readable on this device when Firebase is temporarily unavailable. */
export function useVocabularyCatalog(){
 const {data,identity,save}=useApp();
 const [cached,setCached]=useState<VocabularyCatalogRecord[]>(readCatalogCache);
 const [recent,setRecent]=useState<VocabularyCatalogRecord[]>([]);
 const live=data.settings.filter(row=>row.id.startsWith('vocabulary-')) as VocabularyCatalogRecord[];
 useEffect(()=>{if(!live.length)return;cacheCatalogRecords(live);setCached(readCatalogCache());},[data.settings]);
 const rows=useMemo(()=>[...new Map([...cached,...live,...recent].map(row=>[row.id,row])).values()],[cached,live,recent]);
 async function update(row:VocabularyCatalogRecord){
  if(!identity?.teacher)throw Error('Teacher access required.');
  await save('settings',row as Row);
  cacheCatalogRecords([row]);setRecent(previous=>[...previous.filter(item=>item.id!==row.id),row]);
 }
 return {rows,update,teacher:identity?.teacher===true};
}
