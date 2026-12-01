import { describe,expect,it } from 'vitest';
import { emptyData } from '../src/domain';
import { stampPublishedContent } from '../src/content-publication';

describe('student content notification stamps',()=>{
 const at='2026-12-01T10:00:00.000Z';
 it('stamps the first publication without changing drafts or previous records',()=>{
  const data=emptyData();data.lessons=[{id:'lesson',published:false,title:'Reading',recordingUrl:''}];
  const updates=stampPublishedContent(data,[{table:'lessons',row:{...data.lessons[0],published:true,recordingUrl:'https://youtu.be/abcdefghijk'}},{table:'assignments',row:{id:'draft',published:false,title:'Quiz'}}],at);
  expect(updates[0].row).toMatchObject({publishedAt:at,contentUpdatedAt:at});
  expect(updates[1].row.publishedAt).toBeUndefined();
  expect(data.lessons[0].published).toBe(false);
 });
 it('flags a new recording while ignoring a save with no student-facing change',()=>{
  const data=emptyData();data.lessons=[{id:'lesson',published:true,title:'Reading',recordingUrl:'',publishedAt:'2026-11-01T00:00:00.000Z'}];
  const unchanged=stampPublishedContent(data,[{table:'lessons',row:{...data.lessons[0]}}],at)[0].row;
  expect(unchanged.contentUpdatedAt).toBeUndefined();
  const updated=stampPublishedContent(data,[{table:'lessons',row:{...data.lessons[0],recordingUrl:'https://youtu.be/abcdefghijk'}}],at)[0].row;
  expect(updated).toMatchObject({publishedAt:'2026-11-01T00:00:00.000Z',contentUpdatedAt:at});
 });
});
