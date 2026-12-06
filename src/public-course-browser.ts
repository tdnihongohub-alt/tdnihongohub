import type { Data,Row } from './domain';
import { paidModule } from './course-enrollment';
import { youtubeId } from './domain';
import { isPublicLearning } from './public-learning-access';
export type CourseAccessFilter='All'|'Free'|'Paid';
export function browseCourses(data:Data,access:CourseAccessFilter='All',category='All'){
 return data.courses.filter(course=>course.published&&course.active!==false&&!course.deleted&&(category==='All'||course.category===category)&&(access==='All'||courseHasAccessOption(data,course,access)));
}
export function courseHasAccessOption(data:Data,course:Row,access:'Free'|'Paid'){
 const modules=data.batches.filter(module=>module.courseId===course.id&&module.active!==false&&!module.deleted);
 if(access==='Paid')return course.access==='paid'||Number(course.monthlyFee)>0||modules.some(module=>paidModule(data,module));
 return course.access==='free'&&!(Number(course.monthlyFee)>0);
}
export function publicRecordings(data:Pick<Data,'courses'|'batches'|'lessons'>){
 return data.lessons.filter(lesson=>{
  if(lesson.published!==true||lesson.visibility!=='public'||lesson.deleted||lesson.publicPaid===true||Number(lesson.monthlyFee)>0||!youtubeId(lesson.recordingUrl||''))return false;
  if(lesson.batchId||lesson.batchIds?.length)return isPublicLearning(data,lesson);
  const course=data.courses.find(course=>course.id===lesson.courseId);
  return lesson.access!=='paid'&&course?.access!=='paid'&&!(Number(course?.monthlyFee)>0);
 });
}
