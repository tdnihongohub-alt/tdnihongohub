import type { Row } from './domain';
import { withAlGrammarSyllabus } from './al-grammar-plan';
import { withGrammarSyllabus } from './jlpt-grammar';
export const syllabusScope=(courseId:string,batchId='')=>courseId+(batchId?'__'+batchId:'');
export const syllabusConfigId=(courseId:string,batchId='')=>'syllabus-config-'+syllabusScope(courseId,batchId);
export function syllabusConfig(settings:Row[],courseId:string,batchId=''):Row{const id=syllabusConfigId(courseId,batchId),live=settings.find(row=>row.id===id);let cached:Row|null=null;try{const value=JSON.parse(localStorage.getItem('td-'+id)||'null');if(value?.id===id)cached=value;}catch{}return (cached&&(!live||Date.parse(cached.updatedAt||'')>Date.parse(live.updatedAt||'1970-01-01'))?cached:live)||{id,name:'Syllabus',hiddenIds:[],useBuiltIn:true};}
export function visibleSyllabus(lessons:Row[],courseId:string,config:Row,module?:Row){
 const hidden=new Set(Array.isArray(config.hiddenIds)?config.hiddenIds:[]);
 const base=config.useBuiltIn===false?lessons:withGrammarSyllabus(lessons,courseId);
 const rows=config.useAlPlan!==false&&module?.courseId===courseId?withAlGrammarSyllabus(base,module):base;
 return rows.filter(row=>row.inSyllabus===true&&!hidden.has(row.id));
}
export function syllabusSnapshot(config:Row){return {...(typeof config.useAlPlan==='boolean'?{useAlPlan:config.useAlPlan}:{}),...(config.columns?{columns:config.columns}:{}),...(config.cells?{cells:config.cells}:{}),...(config.statuses?{statuses:config.statuses}:{}),name:String(config.name||'Syllabus').slice(0,100),hiddenIds:Array.isArray(config.hiddenIds)?config.hiddenIds.filter(id=>typeof id==='string'):[],useBuiltIn:config.useBuiltIn!==false};}
export function changedSyllabus(config:Row,removedIds:string[],name?:string,clear=false,visibleBefore?:string[]):Row{
 const hiddenIds=[...new Set([...syllabusSnapshot(config).hiddenIds,...removedIds])];
 if(hiddenIds.length>10000)throw Error('This syllabus has reached its archive limit. Export a backup before continuing.');
 const title=String(name??config.name??'Syllabus').trim();if(!title||title.length>100)throw Error('Enter a syllabus name up to 100 characters.');
 return {...config,id:config.id,name:title,hiddenIds,useBuiltIn:clear?false:config.useBuiltIn!==false,...(clear?{useAlPlan:false}:{}),previous:{...syllabusSnapshot(config),...(visibleBefore||clear?{visibleIds:visibleBefore||removedIds}:{})},updatedAt:new Date().toISOString()};
}
export function restoreSyllabus(config:Row,currentRows:Row[]):Row{
 if(!config.previous)throw Error('There is no earlier syllabus to restore.');
 const previous=syllabusSnapshot(config.previous),ids=config.previous.visibleIds;
 const hiddenIds=[...new Set([...previous.hiddenIds,...(Array.isArray(ids)?currentRows.filter(row=>!ids.includes(row.id)).map(row=>row.id):[])])];
 return {id:config.id,...previous,hiddenIds,previous:{...syllabusSnapshot(config),visibleIds:currentRows.map(row=>row.id)},updatedAt:new Date().toISOString()};
}
export type ImportedSyllabusTopic={title:string;reading:string;sinhala:string;english:string;duplicate:boolean};
const fingerprint=(row:Row)=>[row.title,row.syllabusReading||'',row.syllabusMeaning||'',row.syllabusMeaningEnglish||''].map(value=>String(value).normalize('NFKC').trim().toLowerCase()).join('|');
export function parseSyllabusImport(text:string,existing:Row[]):ImportedSyllabusTopic[]{
 const lines=text.split(/\r?\n/).map(line=>line.replace(/^\uFEFF/,'').trimEnd()).filter(line=>line.trim());if(!lines.length)throw Error('Paste at least one topic.');if(lines.length>200)throw Error('Import up to 200 topics at a time.');
 const seen=new Set(existing.map(fingerprint));
 return lines.map((line,index)=>{
  const [title,reading='',sinhala='',english='']=line.split('\t').map(value=>value.trim());
  if(!title||title.length>200||reading.length>150||sinhala.length>500||english.length>500)throw Error('Check the field lengths on line '+(index+1)+'.');
  const key=fingerprint({id:'',title,syllabusReading:reading,syllabusMeaning:sinhala,syllabusMeaningEnglish:english});const duplicate=seen.has(key);seen.add(key);return {title,reading,sinhala,english,duplicate};
 });
}
export function importedSyllabusRows(topics:ImportedSyllabusTopic[],courseId:string,batchId:string,allLessons:Row[],makeId:()=>string,published=false,allowDuplicates=false):Row[]{
 if(!topics.length||topics.length>200)throw Error('Choose 1–200 topics.');if(!allowDuplicates&&topics.some(row=>row.duplicate))throw Error('Duplicate topics need your explicit confirmation.');
 const start=Math.max(0,...allLessons.filter(row=>row.courseId===courseId&&(!row.batchId||row.batchId===batchId)).map(row=>Number(row.weekNumber)||0));
 if(start+topics.length>520)throw Error('This module has reached 520 section numbers. Add topics individually to existing sections.');
 return topics.map((topic,index)=>({id:makeId(),title:topic.title,courseId,batchId,module:'Syllabus',inSyllabus:true,sectionType:'topic',weekNumber:start+index+1,weekTitle:topic.title,syllabusOrder:start+index+1,syllabusReading:topic.reading,syllabusMeaning:topic.sinhala,syllabusMeaningEnglish:topic.english,notes:'',recordingUrl:'',resourceUrl:'',published,visibility:'members',createdAt:new Date().toISOString()}));
}
