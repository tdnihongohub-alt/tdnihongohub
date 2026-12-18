let registration:Promise<ServiceWorkerRegistration|undefined>|undefined;
export function registerSharedOffline():Promise<ServiceWorkerRegistration|undefined>{
 if(!import.meta.env.PROD||typeof navigator==='undefined'||!('serviceWorker' in navigator))return Promise.resolve(undefined);
 return registration||=(navigator.serviceWorker.register('/shared-offline-sw.js',{updateViaCache:'none'}).catch(()=>undefined));
}
