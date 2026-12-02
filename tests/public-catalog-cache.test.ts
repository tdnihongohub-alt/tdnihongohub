import { afterEach, describe, expect, it } from 'vitest';
import { cachedPublicRows, rememberPublicRows } from '../src/public-catalog-cache';

const saved = new Map<string, string>();
const storage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => { saved.set(key, value); },
};

afterEach(() => { saved.clear(); Reflect.deleteProperty(globalThis, 'localStorage'); });

describe('saved public course catalog', () => {
  it('shows the verified published course snapshot on a first visit during a database outage', () => {
    expect(cachedPublicRows('courses').map(row => row.title)).toEqual([
      '📚 AL Free Zone 🎓',
      '2027 AL Squad (Paper)',
      '2027 AL Squad (Theory)',
      '2028 AL Squad (Theory)',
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
});
