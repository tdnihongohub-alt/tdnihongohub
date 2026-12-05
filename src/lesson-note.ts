import { parseSriLanka,sriLankaInput } from './assignment-scheduling';
import type { Row } from './domain';
import { validateInlineImages } from './inline-images';
import type { InlineImage } from './inline-images';

export type NoteMode='draft'|'now'|'scheduled';
export type NoteSection={id:string;title:string;body:string;images?:InlineImage[]};
export function noteSections(note:Pick<Row,'id'> & {body?:string;sections?:NoteSection[]}|null|undefined):NoteSection[]{
 if(Array.isArray(note?.sections)&&note.sections.length)return note.sections;
 return note?.body?[{id:'original',title:'Lesson notes',body:note.body}]:[];
}
export function sectionsBody(sections:NoteSection[]){return sections.map(s=>`${s.title.trim()}\n${s.body}`).join('\n\n');}
export function lessonNote(id:string,body:string,mode:NoteMode,date:string,sections?:NoteSection[]):Row{
 if(sections){
  if(sections.length>20||new Set(sections.map(s=>s.id)).size!==sections.length)throw Error('Use up to 20 notes with unique IDs.');
  if(sections.some(s=>!s.id||!s.title.trim()||s.title.length>150||!s.body.trim()&&!s.images?.length))throw Error('Each note needs a title and text or images. Remove empty notes before saving.');
  validateInlineImages(sections.flatMap(s=>s.images||[]));
  body=sectionsBody(sections);
 }
 const releaseAt=mode==='scheduled'&&body.trim()?parseSriLanka(date):0;
 if(mode==='scheduled'&&body.trim()&&(!releaseAt||sriLankaInput(releaseAt)!==date))throw Error('Choose a valid note release date and time.');
 if(body.length>20000)throw Error('Lesson notes can contain up to 20,000 characters.');
 return {id,body,published:mode!=='draft'&&!!body.trim(),releaseAt,...(sections?{sections}: {})};
}

export function noteVisible(note:Row,now=Date.now()){
 return note.published===true&&note.releaseAt<=now&&!!note.body?.trim();
}
