import type { Row } from './domain';
const key=(table:string,courseId:string,batchId:string)=>`td-free-catalog-v1:${table}:${encodeURIComponent(courseId)}:${encodeURIComponent(batchId)}`;
export function rememberFreeScope(table:'lessons'|'assignments',courseId:string,batchId:string,rows:Row[]){
 // This is only called after a successful query for a known free scope.
 const fields=table==='lessons'?['id','title','courseId','batchId','published','module','weekTitle','notes','recordingUrl','hasManagedNotes','notesPublished','notesReleaseAt','resourceUrl','tutes','flashcardSets','hasFlashcards','flashcardCount']:['id','title','kind','responseMode','lessonId','courseId','batchId','batchIds','published','releaseAt','timeLimitMinutes'];
 const index=rows.map(row=>({...Object.fromEntries(fields.filter(f=>row[f]!==undefined).map(f=>[f,row[f]])),questionCount:row.formQuestions?.length||0}));
 try{localStorage.setItem(key(table,courseId,batchId),JSON.stringify(index));}catch{/* Individual shared pages keep their own offline copies. */}
}
export function cachedFreeScope(table:'lessons'|'assignments',courseId:string,batchId:string):Row[]{try{const rows=JSON.parse(localStorage.getItem(key(table,courseId,batchId))||'[]');return Array.isArray(rows)?rows.filter(row=>row.courseId===courseId&&row.published===true&&((row.batchId||'')===batchId||!!batchId&&row.batchIds?.includes(batchId))):[];}catch{return [];}}
export function forgetFreeScope(table:'lessons'|'assignments',courseId:string,batchId:string){try{localStorage.removeItem(key(table,courseId,batchId));}catch{/* Storage may be disabled. */}}
