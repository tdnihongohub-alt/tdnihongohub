import { useEffect,useRef,useState } from 'react';
import { registerSharedOffline } from './offline-registration';
import './site-update-notice.css';

export function SiteUpdateNotice(){
 const [waiting,setWaiting]=useState<ServiceWorker|null>(null),[applying,setApplying]=useState(false);
 const requested=useRef(false);
 useEffect(()=>{
  let stopped=false,lastCheck=0;
  const cleanups:(()=>void)[]=[];
  void registerSharedOffline().then(registration=>{
   if(!registration||stopped)return;
   const ready=()=>{if(!stopped&&registration.waiting&&navigator.serviceWorker.controller)setWaiting(registration.waiting);};
   const installing=()=>{const worker=registration.installing;if(!worker)return;const changed=()=>{if(!stopped&&worker.state==='installed'&&navigator.serviceWorker.controller)setWaiting(worker);else ready();};worker.addEventListener('statechange',changed);cleanups.push(()=>worker.removeEventListener('statechange',changed));};
   const check=()=>{if(Date.now()-lastCheck<60000||navigator.onLine===false)return;lastCheck=Date.now();void registration.update().then(ready).catch(()=>{});};
   const changed=()=>{if(requested.current)window.location.reload();};
   registration.addEventListener('updatefound',installing);navigator.serviceWorker.addEventListener('controllerchange',changed);
   window.addEventListener('focus',check);window.addEventListener('online',check);
   cleanups.push(()=>registration.removeEventListener('updatefound',installing),()=>navigator.serviceWorker.removeEventListener('controllerchange',changed),()=>window.removeEventListener('focus',check),()=>window.removeEventListener('online',check));
   installing();ready();check();
  });
  return()=>{stopped=true;cleanups.forEach(cleanup=>cleanup());};
 },[]);
 if(!waiting)return null;
 return <aside className="site-update-notice" role="status"><strong>A website update is ready</strong><p>Save your current work, then update to see the latest improvements. Your saved offline lessons stay available.</p><button type="button" className="button primary small" disabled={applying} onClick={()=>{
  if(!confirm('Update the website now? Save any unfinished lesson, payment or quiz entry first. Saved offline lessons will stay available.'))return;
  requested.current=true;setApplying(true);if(waiting.state==='activated'){window.location.reload();return;}waiting.postMessage({type:'APPLY_SITE_UPDATE'});
 }}>{applying?'Updating…':'Update website'}</button></aside>;
}
