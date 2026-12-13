import { useState } from 'react';
import type { Row } from './domain';
import { uid } from './domain';
import { useApp } from './store';
import { Modal } from './ui';
import { changedSyllabus,parseSyllabusImport,importedSyllabusRows } from './syllabus-management';
export type SyllabusManagerMode='new'|'clear'|'remove'|'import';
export function exportSyllabusTopics(rows:Row[],name:string){
 const clean=(value:unknown)=>String(value||'').replace(/[\t\r\n]+/g,' ');
 const text=rows.map(row=>[row.title,row.syllabusReading,row.syllabusMeaning,row.syllabusMeaningEnglish].map(clean).join('\t')).join('\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/tab-separated-values;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download=(name.replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,80)||'syllabus')+'.tsv';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function SyllabusManager({mode,rows,previousRows=rows,config,courseId,batchId,onUpdate,onClose,onDone}:{mode:SyllabusManagerMode;rows:Row[];previousRows?:Row[];config:Row;courseId:string;batchId:string;onUpdate:(row:Row,action:string)=>Promise<void>;onClose:()=>void;onDone:()=>void}){
 const {data,batch,identity,notify}=useApp();const [name,setName]=useState(''),[text,setText]=useState(''),[preview,setPreview]=useState<ReturnType<typeof parseSyllabusImport>|null>(null),[duplicates,setDuplicates]=useState(false),[publish,setPublish]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const titles={new:'Create a fresh syllabus',clear:'Clear this syllabus',remove:'Remove selected topics',import:'Import syllabus topics'};
 if(!identity?.teacher)return null;
 async function apply(){setBusy(true);setError('');try{
  if(mode==='import'){
   if(!preview)throw Error('Preview the topics first.');
   const selected=duplicates?preview:preview.filter(row=>!row.duplicate);
   if(!selected.length)throw Error('All topics already exist. Change the list or explicitly confirm duplicate copies.');
   const fresh=importedSyllabusRows(selected,courseId,batchId,data.lessons,()=>uid('SYL-'),publish,duplicates);
   await batch(fresh.map(row=>({table:'lessons' as const,row})));notify(fresh.length+' syllabus topics '+(publish?'published.':'saved as drafts.'));
  }else{await onUpdate(changedSyllabus(config,rows.map(row=>row.id),mode==='new'?name:undefined,mode!=='remove',previousRows.map(row=>row.id)),'syllabus_'+mode);notify(mode==='remove'?'Topics removed from this syllabus.':'Your empty syllabus is ready.');}
  onDone();onClose();
 }catch(cause){setError((cause as Error).message);}finally{setBusy(false);}}
 return <Modal title={titles[mode]} onClose={()=>{if(!busy)onClose();}}><form onSubmit={event=>{event.preventDefault();void apply();}}><div className="form-body">
 {mode==='new'&&<label className="form-field">New syllabus name<input required maxLength={100} value={name} onChange={event=>setName(event.target.value)} placeholder="For example: N4 July · New teaching plan"/></label>}
 {mode!=='import'?<><p>{rows.length} {mode==='remove'?'selected topics will be removed from':'current topics will be cleared from'} this {batchId?'module’s':'shared course'} syllabus.</p><p className="notice-bar">Lesson files, recordings, quizzes, submissions and student progress stay saved. You can restore the previous syllabus from the toolbar. New topics can be added immediately.</p><details><summary>Review affected topics</summary><ul>{rows.map(row=><li key={row.id}>{row.title}</li>)}</ul></details></>:<><p>Paste one topic per line. You can paste four spreadsheet columns: topic, Hiragana, Sinhala meaning, English meaning. Up to 200 topics at a time.</p><label className="form-field">Topic list<textarea rows={9} value={text} onChange={event=>{setText(event.target.value);setPreview(null);setDuplicates(false);}} placeholder={'間\tあいだ\tඅතරතුර\tduring\n後で\tあとで\tපසුව\tafter'}/></label><button type="button" className="button" onClick={()=>{try{setPreview(parseSyllabusImport(text,[...rows,...data.lessons.filter(row=>row.inSyllabus&&row.courseId===courseId&&(!row.batchId||row.batchId===batchId))]));setError('');}catch(cause){setError((cause as Error).message);}}}>Preview import</button>{preview&&<section className="syllabus-import-preview"><p><strong>{preview.length} topics</strong> · {preview.filter(row=>row.duplicate).length} duplicates detected</p>{preview.some(row=>row.duplicate)&&<label className="check-line"><input type="checkbox" checked={duplicates} onChange={event=>setDuplicates(event.target.checked)}/>I confirm that duplicate topics should also be created. Otherwise they are skipped.</label>}<ol>{preview.map((row,index)=><li key={index}><strong>{row.title}</strong> · {row.reading} {row.duplicate&&<small>Duplicate — {duplicates?'will be added':'will be skipped'}</small>}</li>)}</ol><label className="check-line"><input type="checkbox" checked={publish} onChange={event=>setPublish(event.target.checked)}/>Publish these topics now</label><small>Leave unchecked to review them as drafts and publish topic by topic.</small></section>}</>}
 {error&&<p className="error" role="alert">{error}</p>}</div><div className="form-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={busy||mode==='import'&&!preview}>{busy?'Saving…':mode==='new'?'Create empty syllabus':mode==='import'?'Import topics':mode==='remove'?'Remove topics':'Clear syllabus'}</button></div></form></Modal>;
}
