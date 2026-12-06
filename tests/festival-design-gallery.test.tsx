import React from 'react';
import { describe,it,expect } from 'vitest';
import { readFileSync,statSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { festivalDesigns,generalHeroImage,heroArtwork } from '../src/festival-designs';
import { selectedFestival,festivityFor } from '../src/festivity';
import { monthlyAppearanceRecord,monthlyThemes,manualFestivalRecord,appearanceRecord } from '../src/season-theme';
import { FestivalDesignGallery } from '../src/FestivalDesignGallery';
import { CulturalHero } from '../src/CulturalHero';
import { HeroDesignContext } from '../src/festivity-context';

describe('monthly homepage designs',()=>{
 it('has a real full-size illustration and thumbnail for all twelve months, plus the preserved original',()=>{
  expect(festivalDesigns.map(item=>item.month)).toEqual(Array.from({length:12},(_,i)=>i+1));
  expect(new Set(festivalDesigns.map(item=>item.image)).size).toBe(12);
  for(const design of festivalDesigns){
   for(const asset of [design.image,design.thumbnail]){expect(statSync('public'+asset).size).toBeGreaterThan(1000);expect(readFileSync('public'+asset).toString('ascii',0,4)).toBe('RIFF');}
   expect(heroArtwork(design.id).src).toBe(design.image);
  }
  expect(heroArtwork('none').src).toBe(generalHeroImage);expect(statSync('public'+generalHeroImage).size).toBeGreaterThan(1000);
 });
 it('changes automatically by Sri Lanka month, keeps a manual choice, and restores General',()=>{
  const automatic=monthlyAppearanceRecord(monthlyThemes),manual=manualFestivalRecord('summer','tanabata',automatic);
  expect(selectedFestival(automatic,new Date('2026-12-31T18:29:00Z'))).toBe('christmas');
  expect(selectedFestival(automatic,new Date('2026-12-31T18:31:00Z'))).toBe('new-year');
  for(const date of ['2026-12-06','2027-01-01','2027-07-07'])expect(selectedFestival(manual,new Date(date))).toBe('tanabata');
  expect(festivityFor({...automatic,decorationsEnabled:false},new Date('2026-12-06'))).toBe('none');
  expect(selectedFestival({...automatic,decorationsEnabled:false},new Date('2026-12-06'))).toBe('christmas');
  expect(selectedFestival(appearanceRecord('general',manual))).toBe('none');
  expect(manual.monthlyThemes).toEqual(automatic.monthlyThemes);
 });
 it('shows every design in the gallery and uses the chosen woman and scene on the homepage',()=>{
  const gallery=renderToStaticMarkup(<FestivalDesignGallery selected="christmas" mode="manual" month={12} onChoose={()=>{}}/>);
  expect(gallery.match(/data-design-card=/g)).toHaveLength(12);expect(gallery).toContain('Use this design');expect(gallery).toContain('Preview Christmas homepage design');
  const hero=renderToStaticMarkup(<MemoryRouter><HeroDesignContext.Provider value="christmas"><CulturalHero/></HeroDesignContext.Provider></MemoryRouter>);
  expect(hero).toContain('/images/festivals/christmas.webp');expect(hero).not.toContain('culture-discovery');expect(hero).not.toContain('culture-tabs');
 });
});
