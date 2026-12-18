import { afterEach,describe,expect,it,vi } from 'vitest';
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.resetModules();});
describe('website update checks',()=>{
 it('shares one registration and checks the update script without using an old browser cache',async()=>{
  vi.stubEnv('PROD',true);const register=vi.fn().mockResolvedValue({scope:'/'});vi.stubGlobal('navigator',{serviceWorker:{register}});
  const {registerSharedOffline}=await import('../src/offline-registration');
  const [first,second]=await Promise.all([registerSharedOffline(),registerSharedOffline()]);expect(first).toBe(second);expect(register).toHaveBeenCalledOnce();expect(register).toHaveBeenCalledWith('/shared-offline-sw.js',{updateViaCache:'none'});
 });
 it('keeps the site usable if installing offline support fails',async()=>{
  vi.stubEnv('PROD',true);vi.stubGlobal('navigator',{serviceWorker:{register:vi.fn().mockRejectedValue(Error('Offline'))}});
  const {registerSharedOffline}=await import('../src/offline-registration');expect(await registerSharedOffline()).toBeUndefined();
 });
});
