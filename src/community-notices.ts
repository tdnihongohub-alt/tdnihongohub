import { safeLink } from './domain';
import type { Row } from './domain';

export type CommunityNotice = { id:string; title:string; body:string; url:string; urlLabel:string; updatedAt:string };

export function communityNotices(row?:Row|null):CommunityNotice[]{
 if(!Array.isArray(row?.notices))return [];
 return row.notices.filter((notice:unknown):notice is CommunityNotice=>{
  if(!notice||typeof notice!=='object')return false;
  const n=notice as Partial<CommunityNotice>;
  return typeof n.id==='string'&&typeof n.title==='string'&&typeof n.body==='string'&&typeof n.updatedAt==='string'&&typeof n.url==='string'&&typeof n.urlLabel==='string';
 }).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
}

export function validateCommunityNotice(value:Record<string,unknown>,id:string,at=new Date().toISOString()):CommunityNotice{
 const title=String(value.title||'').trim(),body=String(value.body||'').trim(),url=String(value.url||'').trim(),urlLabel=String(value.urlLabel||'').trim();
 if(!title||title.length>120)throw Error('Enter a title of up to 120 characters.');
 if(!body||body.length>1200)throw Error('Enter a message of up to 1,200 characters.');
 if(url&&!safeLink(url))throw Error('Use a full http:// or https:// link.');
 return {id,title,body,url,urlLabel:urlLabel.slice(0,50)||'Open link',updatedAt:at};
}
