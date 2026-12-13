import type { ReactNode,KeyboardEvent } from 'react';
import { useApp } from './store';
import type { Row } from './domain';
import { noteSections } from './lesson-note';
import { InlineImages } from './InlineImages';
import { JapaneseReadAloud } from './JapaneseReadAloud';
import './protected-notes.css';

export function blockNoteShortcut(event:Pick<KeyboardEvent,'ctrlKey'|'metaKey'|'key'|'preventDefault'>){
 if((event.ctrlKey||event.metaKey)&&['a','c','x','s','p','insert'].includes(event.key.toLowerCase()))event.preventDefault();
}
export function ProtectedNotes({children}:{children:ReactNode}){
 const {identity}=useApp();
 if(identity?.teacher)return <div className="admin-note-content">{children}</div>;
 return <div className="protected-note-content" tabIndex={0} aria-label="Lesson notes, reading view" onCopy={e=>e.preventDefault()} onCut={e=>e.preventDefault()} onContextMenu={e=>e.preventDefault()} onDragStart={e=>e.preventDefault()} onKeyDown={blockNoteShortcut}>{children}</div>;
}
export function NoteContent({note}:{note:Row}){
 return <ProtectedNotes>{noteSections(note).map(section=><section className="lesson-note-section" key={section.id}><h4>{section.title}</h4>{section.id.startsWith('textbook-')&&<JapaneseReadAloud text={section.body}/>}<p className="preserve-lines">{section.body}</p><InlineImages images={section.images}/></section>)}</ProtectedNotes>;
}
