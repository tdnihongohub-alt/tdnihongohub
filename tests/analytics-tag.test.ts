import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe,it,expect } from 'vitest';

describe('Analytics boot before the app loads',()=>{
 it('queues initialization and configuration for the same GA4 stream loaded by the Google script',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const loader=html.match(/<script async src="https:\/\/www.googletagmanager.com\/gtag\/js\?id=([^"]+)"/);
  expect(loader?.[1]).toBe('G-VH410YMSH6');
  const inline=html.match(/<script>\s*([\s\S]*?)<\/script>/)![1];
  const scope:Record<string,any>={};scope.window=scope;
  runInNewContext(inline,scope);
  const commands=scope.dataLayer.map((args:IArguments)=>Array.from(args));
  expect(commands[0][0]).toBe('js');expect(commands[1]).toEqual(['config',loader![1]]);
  expect(commands.filter((args:any[])=>args[0]==='config')).toHaveLength(1);
  expect(html).not.toContain('gtm.js');
 });
});
