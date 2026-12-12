import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect } from 'vitest';
import { CulturalHero } from '../src/CulturalHero';
import { publicNavigation } from '../src/public-navigation';

describe('homepage navigation cards',()=>{
 it('renders every current navigation item with an icon and description',()=>{
  const html=renderToStaticMarkup(<MemoryRouter><CulturalHero/></MemoryRouter>);
  for(const item of publicNavigation){expect(html).toContain(item.label);expect(html).toContain(item.to.replaceAll('&','&amp;'));}
  expect(html.match(/class="hero-feature-icon"/g)).toHaveLength(publicNavigation.length);
  expect(html).toContain('Lesson PDFs &amp; listening audio');
 });
});
