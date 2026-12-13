import { grammarPlanLines } from './jlpt-grammar';
import { n4StudyWords,n4WordSelection } from './n4-materials';
import { today } from './domain';
import type { Data,Row,Table } from './domain';
import { newStudyPlan } from './study-plan';
import { writingCharacters } from './writing-characters';
import { addDays } from './domain';
import { firstStudyPracticeDate,studyExamParts } from './study-practice-exams';

export function studyPlanSetup(data:Data){
 const changes:{table:Table;row:Row}[]=[];
 for(const level of ['N4','N5'] as const)for(const [month,date] of [['July','2027-07-04'],['December','2027-12-05']]){
  const courseId='squad-'+level.toLowerCase(),batchId='MOD-STUDY-'+level+'-'+date.slice(0,7),id='PLAN-'+level+'-'+date.slice(0,7);
  if(!data.courses.some(course=>course.id===courseId&&course.active!==false&&!course.deleted))throw Error('The active '+level+' squad course is required.');
  if(!data.batches.some(module=>module.id===batchId))changes.push({table:'batches',row:{id:batchId,courseId,name:level+' · JLPT '+month+' 2027 study group',access:'free',monthlyFee:0,capacity:1000,startDate:today(),endDate:date,active:true,colour:level==='N4'?'Teal':'Plum',planningCohort:true}});
  const kanji=[...new Set(writingCharacters.filter(word=>word.level===level.toLowerCase()).map(word=>word.character))];
  const plan=newStudyPlan({id,courseId,batchId,level,examDate:date,title:level+' · JLPT '+month+' 2027',kanji,grammar:grammarPlanLines(level),...(level==='N4'?{...n4WordSelection(n4StudyWords),vocabularySet:'n4-documents-all'}:{}),targets:{kanji:kanji.length,vocabulary:level==='N4'?n4StudyWords.length:0,grammar:grammarPlanLines(level).length,lessons:0}});
  if(data.studyPlans.some(row=>row.id===id))continue;
  changes.push({table:'studyPlans',row:plan});
  for(const variant of [0,1] as const)for(const exam of studyExamParts(plan,variant,addDays(firstStudyPracticeDate(plan),variant*7)))if(!data.assignments.some(row=>row.id===exam.id))changes.push({table:'assignments',row:exam});
 }
 return changes;
}
