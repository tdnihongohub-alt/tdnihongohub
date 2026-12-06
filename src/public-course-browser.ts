import type { Data,Row } from './domain';
import { paidModule } from './course-enrollment';
export type CourseAccessFilter='All'|'Free'|'Paid';
export function browseCourses(data:Data,access:CourseAccessFilter='All',category='All'){
 return data.courses.filter(course=>course.published&&course.active!==false&&!course.deleted&&(category==='All'||course.category===category)&&(access==='All'||courseHasAccessOption(data,course,access)));
}
export function courseHasAccessOption(data:Data,course:Row,access:'Free'|'Paid'){
 const modules=data.batches.filter(module=>module.courseId===course.id&&module.active!==false&&!module.deleted);
 if(access==='Paid')return course.access==='paid'||Number(course.monthlyFee)>0||modules.some(module=>paidModule(data,module));
 return course.access==='free'&&!(Number(course.monthlyFee)>0);
}
