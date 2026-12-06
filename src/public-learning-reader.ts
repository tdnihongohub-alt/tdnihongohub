import { doc,getDoc } from '@firebase/firestore/lite';
import { publicDb } from './firebase';
import type { Row } from './domain';
import { isPublicLearning } from './public-learning-access';
import { hostedRecord,readHostedLearning } from './hosted-learning';
import type { SharedKind } from './shared-offline';
/** Resolve the current course/module lock before rendering or caching a public link. */
export async function readPublicLearningRecord(kind:SharedKind,id:string):Promise<Row|null>{
 const published=hostedRecord(await readHostedLearning(),kind,id);
 if(!publicDb)return published;
 const table=kind==='quiz'?'assignments':kind==='flashcards'?'flashcardDecks':'lessons';
 const result=await getDoc(doc(publicDb,table,id));if(!result.exists())return published?.hostingOnly===true?published:null;
 const row:Row={...result.data(),id:result.id};
 const course=await getDoc(doc(publicDb,'courses',row.courseId));if(!course.exists())return null;
 const ids:string[]=Array.isArray(row.batchIds)&&row.batchIds.length?row.batchIds:row.batchId?[row.batchId]:[];
 const modules:Row[]=[];for(const moduleId of ids.filter(id=>id!=='__multiple__')){const snapshot=await getDoc(doc(publicDb!,'batches',moduleId));if(snapshot.exists()){const item:Row={...snapshot.data(),id:snapshot.id};modules.push(item);if(item.courseId===row.courseId&&item.active===true&&item.access!=='paid'&&Number(item.monthlyFee||0)===0)break;}}
 const data={courses:[{...course.data(),id:course.id}],batches:modules.filter((m):m is Row=>!!m)};
 if(!isPublicLearning(data,row))return null;
 if(kind==='flashcards'){const lesson=await getDoc(doc(publicDb,'lessons',row.lessonId));if(!lesson.exists()||!lesson.data().published||!isPublicLearning(data,{...lesson.data(),id:lesson.id}))return null;}
 return {...row,publicFree:true};
}
