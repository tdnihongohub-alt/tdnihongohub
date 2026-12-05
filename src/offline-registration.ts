export function registerSharedOffline(){
 if(import.meta.env.PROD&&'serviceWorker' in navigator)void navigator.serviceWorker.register('/shared-offline-sw.js').catch(()=>{/* Shared links remain available online. */});
}
