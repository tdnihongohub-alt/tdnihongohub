import { describe, expect, it } from 'vitest';
import { communityNotices, validateCommunityNotice } from '../src/community-notices';

describe('public community announcements',()=>{
 it('trims content, validates links and keeps line breaks in the message',()=>{
  const notice=validateCommunityNotice({title:'  New lesson  ',body:'Line one\n\nLine two',url:'https://example.com/lesson',urlLabel:'Read lesson'},'n1','2026-12-01T00:00:00.000Z');
  expect(notice).toMatchObject({title:'New lesson',body:'Line one\n\nLine two',urlLabel:'Read lesson'});
  expect(()=>validateCommunityNotice({title:'Hello',body:'Update',url:'javascript:alert(1)'},'n2')).toThrow('link');
 });
 it('shows newest announcements first and ignores malformed entries',()=>{
  const early=validateCommunityNotice({title:'First',body:'A'},'n1','2026-11-01T00:00:00.000Z');
  const later=validateCommunityNotice({title:'Next',body:'B'},'n2','2026-12-01T00:00:00.000Z');
  expect(communityNotices({id:'communityNotices',notices:[early,null,later]}).map(n=>n.id)).toEqual(['n2','n1']);
 });
});
