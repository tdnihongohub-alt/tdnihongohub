import { afterEach, describe, expect, it } from 'vitest';
import { cachedPublicRows, rememberPublicRows,fallbackPublicRows } from '../src/public-catalog-cache';
import type { HostedLearning } from '../src/hosted-learning';

const saved = new Map<string, string>();
const storage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => { saved.set(key, value); },
};

afterEach(() => { saved.clear(); Reflect.deleteProperty(globalThis, 'localStorage'); });

describe('saved public course catalog', () => {
  it('shows the verified published course snapshot on a first visit during a database outage', () => {
    expect(cachedPublicRows('courses').map(row => row.title)).toEqual([
      '📚 AL Squad 🎓',
      '📚 OL Squad 🎓',
      'N4 squad',
      'N5 squad',
      '✨ Work/ Study in Japan – Interview Preparation',
      'N4 (2026 - Dec)',
    ]);
    expect(cachedPublicRows('lessons')).toHaveLength(6);
  });

  it('uses a newer public course list and excludes drafts from the saved copy', () => {
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
    rememberPublicRows('courses', [
      { id: 'published', title: 'New teaching course', published: true, active: true },
      { id: 'draft', title: 'Unpublished plan', published: false, active: true },
    ]);
    expect(cachedPublicRows('courses').map(row => row.id)).toEqual(['published']);
    rememberPublicRows('courses', []);
    expect(cachedPublicRows('courses')).toEqual([]);
  });

  it('does not save private lessons or inactive modules', () => {
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
    rememberPublicRows('lessons', [
      { id: 'public', title: 'Free lesson', published: true, visibility: 'public', batchId: '' },
      { id: 'private', title: 'Class lesson', published: true, visibility: 'members', batchId: '' },
    ]);
    rememberPublicRows('batches', [
      { id: 'active', courseId: 'course', active: true },
      { id: 'inactive', courseId: 'course', active: false },
    ]);
    expect(cachedPublicRows('lessons').map(row => row.id)).toEqual(['public']);
    expect(cachedPublicRows('batches').map(row => row.id)).toEqual(['active']);
  });
  it('discards the old browser cache containing retired course names and fees',()=>{
    Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
    saved.set('td-nihongo-public-catalog-v1:courses',JSON.stringify([{id:'old-theory',title:'Old Theory',monthlyFee:5000,published:true}]));
    expect(cachedPublicRows('courses')).toHaveLength(6);
    expect(cachedPublicRows('courses').some(course=>course.id==='old-theory')).toBe(false);
  });
  it('replaces an older complete list rather than bringing removed courses back',()=>{
    Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
    rememberPublicRows('courses',[{id:'removed',title:'Removed',published:true,active:true}]);
    saved.set('td-nihongo-public-catalog-v2:courses:savedAt','2026-12-05T00:00:00Z');
    const hosted={version:1,publishedAt:'2026-12-06T00:00:00Z',coursesComplete:true,courses:[{id:'current',title:'Current',active:true,published:true}],batches:[],lessons:[],assignments:[],lessonNotes:[],flashcardDecks:[]} as HostedLearning;
    expect(fallbackPublicRows('courses',hosted).map(row=>row.id)).toEqual(['current']);
    rememberPublicRows('courses',[{id:'newest',title:'Newest teacher edit',published:true,active:true,teacherNotes:'PRIVATE'},{id:'deactivated',title:'Old',active:false,published:true}]);
    saved.set('td-nihongo-public-catalog-v2:courses:savedAt','2026-12-07T00:00:00Z');
    expect(fallbackPublicRows('courses',hosted).map(row=>row.id)).toEqual(['newest']);
    expect(JSON.stringify(cachedPublicRows('courses'))).not.toContain('PRIVATE');
  });
});
