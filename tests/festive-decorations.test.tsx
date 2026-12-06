import React from 'react';
import { describe,it,expect,vi,afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { festivityFor,festivalOptions } from '../src/festivity';
import { FestivalMotif,FestiveHeader,FestiveCorner } from '../src/FestiveDecorations';
import { FestivityContext } from '../src/festivity-context';
import { monthlyAppearanceRecord,monthlyThemeFor,monthlyThemes } from '../src/season-theme';
import { SeasonTheme,SeasonThemeEditor } from '../src/SeasonTheme';
import { AppContext } from '../src/store';
import { emptyData } from '../src/domain';
afterEach(()=>vi.useRealTimers());
describe('monthly festival illustrations',()=>{
 it('changes real decorative scenes with the Sri Lanka month and respects overrides and the off switch',()=>{
  const row=monthlyAppearanceRecord(monthlyThemes);
  expect(festivityFor(row,new Date('2026-12-06T00:00:00Z'))).toBe('christmas');
  expect(festivityFor(row,new Date('2026-12-31T18:31:00Z'))).toBe('new-year');
  expect(festivityFor(row,new Date('2027-05-01T00:00:00Z'))).toBe('sakura');
  expect(festivityFor(row,new Date('2027-07-07T00:00:00Z'))).toBe('tanabata');
  expect(festivityFor({...row,decorationsEnabled:false})).toBe('none');
  expect(festivityFor({id:'appearance',mode:'manual',season:'general'})).toBe('none');
  expect(festivityFor()).toBe('none');
  const custom=monthlyAppearanceRecord({...monthlyThemes,12:{...monthlyThemes[12],decoration:'tanabata'}},row);
  expect(monthlyThemeFor(custom,new Date('2026-12-06')).decoration).toBe('tanabata');
  expect(festivityFor(custom,new Date('2026-12-06'))).toBe('tanabata');
 });
 it('uses illustrated objects rather than a text or emoji badge',()=>{
  const christmas=renderToStaticMarkup(<FestivalMotif festival="christmas"/>);
  expect(christmas).toContain('data-ornament="christmas-tree"');expect(christmas).toContain('data-ornament="gift"');
  expect(christmas).not.toContain('🎄');
  expect(renderToStaticMarkup(<FestivalMotif festival="tanabata"/>)).toContain('data-ornament="wish-papers"');
  expect(renderToStaticMarkup(<FestivalMotif festival="new-year"/>)).toContain('data-ornament="kadomatsu"');
  expect(renderToStaticMarkup(<FestivalMotif festival="none"/>)).toBe('');
  for(const option of festivalOptions.filter(option=>option.id!=='none'))expect(renderToStaticMarkup(<FestivalMotif festival={option.id}/>)).toContain('aria-hidden="true"');
 });
 it('places decorations around public items under the active theme and lets admins edit or disable them',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-06T00:00:00Z'));
  const data=emptyData();data.settings=[monthlyAppearanceRecord(monthlyThemes)];
  const html=renderToStaticMarkup(<AppContext.Provider value={{data,demo:true,identity:{teacher:true}} as any}><SeasonTheme><FestiveHeader/><FestiveCorner/><SeasonThemeEditor/></SeasonTheme></AppContext.Provider>);
  expect(html).toContain('festive-header');expect(html).toContain('festive-corner');expect(html).toContain('site-festive-decorations');expect(html).toContain('data-festival="christmas"');
  expect(html).toContain('Show festive decorations across the website');expect(html).toContain('Twelve months. Twelve new scenes.');expect(html).toContain('Manual · Keep one design');
  expect(renderToStaticMarkup(<FestivityContext.Provider value="none"><FestiveHeader/><FestiveCorner/></FestivityContext.Provider>)).toBe('');
 });
});
