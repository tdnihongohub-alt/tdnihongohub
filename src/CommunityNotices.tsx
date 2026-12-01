import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from './store';
import { configured } from './firebase';
import { subscribeCommunityNotices } from './repository';
import { uid } from './domain';
import type { Row } from './domain';
import { communityNotices, validateCommunityNotice } from './community-notices';
import { communityCounts } from './community-stats';
import type { CommunityNotice } from './community-notices';
import { Form, Modal, Panel } from './ui';
import './community-notices.css';

function useNotices(){
 const {data,demo}=useApp();const saved=data.settings.find(s=>s.id==='communityNotices');
 const [live,setLive]=useState<Row|null|undefined>(undefined);
 useEffect(()=>{setLive(undefined);if(demo||!configured)return;return subscribeCommunityNotices(setLive,()=>setLive(undefined));},[demo]);
 return communityNotices(demo||live===undefined?saved:live);
}

export function CommunityNotices({compact=false}:{compact?:boolean}){
 const notices=useNotices();
 if(!notices.length)return null;
 return <section className={`community-notices ${compact?'compact':''}`} aria-labelledby={compact?'student-community-notices':'community-notices-title'}><div className="community-notices-heading"><span><Megaphone size={17}/> FROM OUR COMMUNITY</span><h2 id={compact?'student-community-notices':'community-notices-title'}>News for the whole squad.</h2></div><div className="community-notices-list">{notices.slice(0,compact?2:4).map(n=><article key={n.id}><div><small>{new Date(n.updatedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Colombo'})}</small><h3>{n.title}</h3><p>{n.body}</p></div>{n.url&&<a href={n.url} target="_blank" rel="noopener noreferrer">{n.urlLabel}<ArrowUpRight size={15}/></a>}</article>)}</div></section>;
}

export function CommunityNoticesEditor(){
 const {data,save,notify}=useApp();const [editing,setEditing]=useState<CommunityNotice|null|undefined>(null);const [error,setError]=useState('');
 const row=data.settings.find(s=>s.id==='communityNotices');const notices=communityNotices(row);const counts=communityCounts(data.settings.find(s=>s.id==='communityStats'));
 async function write(next:CommunityNotice[]){await save('settings',{...row,id:'communityNotices',notices:next,updatedAt:new Date().toISOString()});}
 return <><Panel className="section-gap" title="Common group announcements" description="Post one update for everyone. It appears on the homepage, community page and student dashboard." action={<button className="button" onClick={()=>{setError('');setEditing(undefined);}}><Plus size={15}/>Add announcement</button>}>
  <div className="community-notice-counts"><span><strong>{counts.youtube.toLocaleString('en-US')}</strong> YouTube subscribers</span><span><strong>{counts.channel.toLocaleString('en-US')}</strong> WhatsApp channel followers</span><Link to="/teacher/settings">Edit follower counts →</Link></div>
  {notices.length?<div className="community-notices-admin">{notices.map(n=><div className="list-row" key={n.id}><Megaphone size={17}/><div><strong>{n.title}</strong><small>{n.body.slice(0,100)}{n.body.length>100?'…':''}</small></div><button className="icon-button" aria-label={`Edit ${n.title}`} onClick={()=>{setError('');setEditing(n);}}><Pencil size={15}/></button><button className="icon-button" aria-label={`Delete ${n.title}`} onClick={()=>{if(!confirm(`Delete “${n.title}” from the public community?`))return;void write(notices.filter(item=>item.id!==n.id)).then(()=>notify('Community announcement deleted.')).catch(e=>notify((e as Error).message));}}><Trash2 size={15}/></button></div>)}</div>:<p className="pad muted">No common announcements yet. Class-specific notices stay below.</p>}
 </Panel>{editing!==null&&<Modal title={editing?'Edit common announcement':'New common announcement'} onClose={()=>setEditing(null)}><Form initial={editing||{title:'',body:'',url:'',urlLabel:''}} fields={[{name:'title',label:'Title',required:true},{name:'body',label:'Message',type:'textarea',wide:true,required:true},{name:'url',label:'Optional link',type:'url',wide:true},{name:'urlLabel',label:'Link label'}]} onCancel={()=>setEditing(null)} submit={editing?'Save announcement':'Publish announcement'} onSave={async values=>{try{const notice=validateCommunityNotice(values,editing?.id||uid('NOTICE-'));await write([notice,...notices.filter(n=>n.id!==notice.id)]);setEditing(null);notify('Community announcement published.');}catch(e){setError((e as Error).message);throw e;}}}/>{error&&<p className="error pad" role="alert">{error}</p>}</Modal>}</>;
}

