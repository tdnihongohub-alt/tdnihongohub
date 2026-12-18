import { hostedRecord,readHostedLearning } from './hosted-learning';
import type { Row } from './domain';
import { publicLessonReady,publicQuizReady } from './public-share';
import { publicFlashcardsReady } from './flashcard-sharing';

export type SharedKind='lesson'|'quiz'|'flashcards';
export type SharedCopy={record:Row;note:Row|null;savedAt:number};
export const sharedCopyKey=(kind:SharedKind,id:string)=>`td-shared-offline-v2:${kind}:${encodeURIComponent(id)}`;
const prefix='td-shared-offline-v2:';
const common=['id','title','published','publicShare','publicFree','publicPaid','courseId','batchId','visibility','releaseAt'];
const fields:Record<SharedKind,string[]>={
 lesson:[...common,'module','recordingUrl','recordingTitle','recordingDescription','resourceUrl','tutes','notes','hasManagedNotes','quizId','quizIds','quizState','homeworkIds'],
 quiz:[...common,'kind','responseMode','instructions','passage','passageImages','worksheetUrl','formQuestions','maxMark','autoGrade','timeLimitMinutes','deadlineAt','dueDate','allowLate'],
 flashcards:[...common,'lessonId','cards','secondsPerCard','cardType'],
};
export function sharedReady(kind:SharedKind,row:Row|null|undefined){return kind==='lesson'?publicLessonReady(row):kind==='quiz'?publicQuizReady(row):publicFlashcardsReady(row);}
function pick(row:Row,keys:string[]):Row{return Object.fromEntries(keys.filter(key=>row[key]!==undefined).map(key=>[key,row[key]])) as Row;}
export function publicCopy(kind:SharedKind,record:Row,note:Row|null=null,now=Date.now()):SharedCopy|null{
 if(!record.id||!sharedReady(kind,record))return null;
 const row=pick(record,fields[kind]);
 if(kind==='quiz'&&Array.isArray(row.formQuestions))row.formQuestions=row.formQuestions.map(q=>pick(q,['id','label','type','required','options','correctOption','explanation','images']));
 if(kind==='flashcards'&&Array.isArray(row.cards))row.cards=row.cards.map(c=>pick(c,['id','kanji','hiragana','meaning']));
 if(kind==='lesson'&&Array.isArray(row.tutes))row.tutes=row.tutes.map(t=>pick(t,['id','title','url']));
 const released=kind==='lesson'&&record.hasManagedNotes&&note?.id===record.id&&note.published===true&&Number.isFinite(note.releaseAt)&&note.releaseAt<=now;
 const publicNote=released?pick(note!,['id','body','published','releaseAt','sections']):null;
 if(publicNote?.sections)publicNote.sections=publicNote.sections.map((s:Row)=>pick(s,['id','title','body','images']));
 return {record:row,note:publicNote,savedAt:now};
}
export function forgetSharedCopy(kind:SharedKind,id:string){try{localStorage.removeItem(sharedCopyKey(kind,id));}catch{/* Storage may be disabled. */}}
export function readSharedCopy(kind:SharedKind,id:string):SharedCopy|null{
 try{const saved=JSON.parse(localStorage.getItem(sharedCopyKey(kind,id))||'null');if(!saved||saved.record?.id!==id||!Number.isFinite(saved.savedAt)||!sharedReady(kind,saved.record))return null;return publicCopy(kind,saved.record,saved.note,saved.savedAt);}catch{return null;}
}
export function saveSharedCopy(kind:SharedKind,record:Row,note:Row|null=null):SharedCopy|null{
 const copy=publicCopy(kind,record,note);if(!copy){forgetSharedCopy(kind,record.id);return null;}
 try{
  const entries=Object.keys(localStorage).filter(key=>key.startsWith(prefix)&&key!==sharedCopyKey(kind,record.id));
  if(entries.length>=40){entries.sort((a,b)=>{try{return JSON.parse(localStorage.getItem(a)||'{}').savedAt-JSON.parse(localStorage.getItem(b)||'{}').savedAt;}catch{return 0;}});for(const key of entries.slice(0,entries.length-39))localStorage.removeItem(key);}
  localStorage.setItem(sharedCopyKey(kind,record.id),JSON.stringify(copy));
 }catch{/* A full/disabled cache does not prevent live practice. */}
 return copy;
}
export function publicAccessDenied(error:unknown){const code=String((error as {code?:string})?.code||'');return /(?:^|\/)(permission-denied|unauthenticated|not-found)$/.test(code);}

/** Only network/quota failures may use an earlier explicitly public copy. */
export async function loadSharedCopy(kind:SharedKind,id:string,fetchRecord:()=>Promise<Row|null>,fetchNote?:()=>Promise<Row|null>,online=typeof navigator==='undefined'||navigator.onLine):Promise<{copy:SharedCopy|null;cached:boolean}>{
 const fallback=async()=>{const local=readSharedCopy(kind,id);if(local)return {copy:local,cached:true};const hosted=await readHostedLearning(),record=hostedRecord(hosted,kind,id);return {copy:record?publicCopy(kind,record,hosted?.lessonNotes.find(n=>n.id===id)||null):null,cached:true};};
 if(!online)return fallback();
 let record:Row|null;
 try{record=await fetchRecord();}catch(error){if(publicAccessDenied(error)){forgetSharedCopy(kind,id);return {copy:null,cached:false};}return fallback();}
 if(!record||record.id!==id||!sharedReady(kind,record)){forgetSharedCopy(kind,id);return {copy:null,cached:false};}
 let note:Row|null=null;
 if(kind==='lesson'&&record.hasManagedNotes&&fetchNote){try{note=await fetchNote();}catch(error){if(!publicAccessDenied(error))note=readSharedCopy(kind,id)?.note||(await readHostedLearning())?.lessonNotes.find(n=>n.id===id)||null;}}
 return {copy:saveSharedCopy(kind,record,note),cached:false};
}
