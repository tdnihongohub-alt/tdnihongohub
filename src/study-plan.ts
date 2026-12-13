import { addDays,today } from './domain';
import type { Row } from './domain';
import { validDate } from './timetable-management';

export const studyMetrics=['kanji','vocabulary','grammar','lessons'] as const;
export type StudyMetric=typeof studyMetrics[number];
export const studyMetricLabels:Record<StudyMetric,string>={kanji:'Kanji entries',vocabulary:'Vocabulary words',grammar:'Grammar points',lessons:'Lessons'};
export type StudyTotals=Record<StudyMetric,number>;
export type StudyPlan=Row&{
 title:string;courseId:string;batchId:string;level:'N4'|'N5';examDate:string;expectedDate:boolean;
 startDate:string;revisionDays:number;studyDays:number[];kanji:string[];vocabulary:string[];grammar:string[];lessonIds:string[];
 targets:StudyTotals;covered:StudyTotals;practice:{listening:number;reading:number;grammar:number;kanji:number};practiceDay:number;
 vocabularyIds?:string[];vocabularySet?:string;published:boolean;weeklyNotes:Record<string,string>;resources:Record<string,string[]>;
};
export const zeroStudyTotals=():StudyTotals=>({kanji:0,vocabulary:0,grammar:0,lessons:0});
export function studyWords(value:string){return [...new Set(value.split(/[\n,、\s]+/u).map(word=>word.trim()).filter(Boolean))];}
export function studyDayNumber(date:string){return new Date(date+'T12:00:00Z').getUTCDay();}
export function studyMonday(date:string){const day=studyDayNumber(date);return addDays(date,-((day+6)%7));}
export function daysBetween(start:string,end:string){return Math.round((Date.parse(end+'T12:00:00Z')-Date.parse(start+'T12:00:00Z'))/86400000);}
export function validateStudyPlan(plan:StudyPlan){
 if(!plan.title.trim()||!plan.courseId||!plan.batchId||!['N4','N5'].includes(plan.level))throw Error('Choose a title, course, module and level.');
 if(!validDate(plan.startDate)||!validDate(plan.examDate)||plan.startDate>=plan.examDate||daysBetween(plan.startDate,plan.examDate)>1100)throw Error('Choose an exam after the start date, within three years.');
 if(!Number.isInteger(plan.revisionDays)||plan.revisionDays<0||plan.revisionDays>180||daysBetween(plan.startDate,plan.examDate)<=plan.revisionDays)throw Error('Leave at least one teaching day before the revision period.');
 if(!plan.studyDays.length||plan.studyDays.some(day=>!Number.isInteger(day)||day<0||day>6))throw Error('Choose at least one study day.');
 for(const key of studyMetrics)if(!Number.isInteger(plan.targets[key])||plan.targets[key]<0||plan.targets[key]>10000||!Number.isInteger(plan.covered[key])||plan.covered[key]<0||plan.covered[key]>plan.targets[key])throw Error('Use whole syllabus totals up to 10,000 and covered amounts within each total.');
 for(const key of ['listening','reading','grammar','kanji'] as const)if(!Number.isInteger(plan.practice[key])||plan.practice[key]<0||plan.practice[key]>100)throw Error('Use weekly practice targets from 0 to 100.');
 if(plan.vocabularyIds?.length&&(plan.vocabularyIds.length!==plan.vocabulary.length||plan.targets.vocabulary>plan.vocabulary.length))throw Error('The linked vocabulary target must fit its word collection. Use the collection button again or edit the vocabulary list.');
 if(plan.kanji.length>10000||plan.vocabulary.length>10000||plan.grammar.length>10000||plan.lessonIds.length>1000)throw Error('Split this syllabus into smaller plans.');
 if(!plan.studyDays.includes(plan.practiceDay))throw Error('Choose a practice day that is also a study day.');
 if(studySchedule(plan).length===0)throw Error('There are no selected study days before revision starts.');
 return plan;
}
export function remainingStudyTargets(plan:StudyPlan):StudyTotals{
 return Object.fromEntries(studyMetrics.map(key=>[key,Math.max(0,plan.targets[key]-plan.covered[key])])) as StudyTotals;
}
export function studySchedule(plan:StudyPlan){
 const end=addDays(plan.examDate,-plan.revisionDays-1),remaining=remainingStudyTargets(plan);
 const dates:string[]=[];
 for(let date=plan.startDate;date<=end;date=addDays(date,1))if(plan.studyDays.includes(studyDayNumber(date)))dates.push(date);
 return dates.map((date,index)=>{
  const targets=Object.fromEntries(studyMetrics.map(key=>[key,Math.floor(remaining[key]/dates.length)+(index<remaining[key]%dates.length?1:0)])) as StudyTotals;
  const ranges=Object.fromEntries(studyMetrics.map(key=>{const base=Math.floor(remaining[key]/dates.length),extra=remaining[key]%dates.length;const start=plan.covered[key]+index*base+Math.min(index,extra);return[key,[start,start+targets[key]]];})) as Record<StudyMetric,[number,number]>;
  return {date,targets,ranges,revision:false};
 });
}
export function studyWeek(plan:StudyPlan,date:string){
 const monday=studyMonday(date),schedule=studySchedule(plan);
 return Array.from({length:7},(_,i)=>{
  const day=addDays(monday,i),scheduled=schedule.find(row=>row.date===day),inRange=day>=plan.startDate&&day<plan.examDate;
  const revision=inRange&&day>addDays(plan.examDate,-plan.revisionDays-1)&&plan.studyDays.includes(studyDayNumber(day));
  return {date:day,targets:scheduled?.targets||zeroStudyTotals(),ranges:scheduled?.ranges,revision,rest:!inRange||!plan.studyDays.includes(studyDayNumber(day)),practice:inRange&&studyDayNumber(day)===plan.practiceDay};
 });
}
export function studyProgressId(uid:string,planId:string,date:string){return uid+'_'+planId+'_'+date;}
export function studyDayDone(progress:Row[],uid:string,planId:string,date:string,metric:string){return progress.some(row=>row.uid===uid&&row.planId===planId&&row.date===date&&row.completed?.includes(metric));}
export function studySummary(plan:StudyPlan,date=today()){
 const schedule=studySchedule(plan),remainingDays=schedule.filter(row=>row.date>=date).length;
 return {daysLeft:Math.max(0,daysBetween(date,plan.examDate)),teachingDays:schedule.length,remainingDays,revisionStarts:addDays(plan.examDate,-plan.revisionDays),remaining:remainingStudyTargets(plan)};
}
export function newStudyPlan(values:Partial<StudyPlan>&Pick<StudyPlan,'id'|'courseId'|'batchId'|'level'|'examDate'>):StudyPlan{
 return {title:values.level+' · JLPT '+values.examDate.slice(0,7),expectedDate:true,startDate:today(),revisionDays:21,studyDays:[1,2,3,4,5,6],kanji:[],vocabulary:[],grammar:[],lessonIds:[],targets:zeroStudyTotals(),covered:zeroStudyTotals(),practice:{listening:1,reading:1,grammar:10,kanji:10},practiceDay:6,published:false,weeklyNotes:{},resources:{},...values};
}
