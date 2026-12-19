import { readFileSync } from 'node:fs';
import { describe,it,expect } from 'vitest';
import { tagManagerId, tagManagerPage } from '../src/GoogleTagManager';

describe('Google Tag Manager entry pages',()=>{
 it('uses the supplied container on home and sign-in only',()=>{
  expect(tagManagerId).toBe('GTM-TG2JKNM8');
  expect(tagManagerPage('/')).toBe(true);
  expect(tagManagerPage('/login')).toBe(true);
  expect(tagManagerPage('/student')).toBe(false);
  expect(tagManagerPage('/teacher')).toBe(false);
  expect(tagManagerPage('/courses')).toBe(false);
 });
 it('does not load the old GA4 stream from the shared document',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  expect(html).not.toContain('G-VH410YMSH6');
  expect(html).not.toContain('gtag/js');
  expect(html).not.toContain('gtm.js');
 });
});
