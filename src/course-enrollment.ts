import { key } from './domain';
import type { Data, Row } from './domain';
import { isPublicModule } from './public-learning-access';

export function courseEnrollment(data:Data,studentId:string,courseId:string){
 return data.courseAccess.find(a=>a.studentId===studentId&&a.courseId===courseId);
}

export function paidModule(data:Data,module:Row){
 return module.access==='paid'||Number(module.monthlyFee||0)>0;
}

export function canOpenModule(data:Data,studentId:string,module:Row){
 if(isPublicModule(data,module))return true;
 if(!data.students.some(s=>s.id===studentId&&s.active&&!s.deleted))return false;
 if(module.active===false)return false;
 const course=data.courses.find(c=>c.id===module.courseId);
 const access=courseEnrollment(data,studentId,module.courseId);
 if(access?.allModules&&access.active===false)return false;
 const assigned=data.enrollments.some(e=>e.studentId===studentId&&e.batchId===module.id&&e.status==='active');
 if(paidModule(data,module))return assigned||access?.allModules===true&&access.active===true;
 if(access?.active===true||assigned)return true;
 return course?.access==='free'&&course.published===true&&course.active!==false&&!course.approvalRequired&&access?.active!==false&&data.studentLinks.some(link=>link.studentId===studentId&&data.savedCourses.some(saved=>saved.uid===link.id&&saved.courseId===module.courseId));
}

export function courseEnrollmentRow(data:Data,studentId:string,courseId:string,active=true):Row{
 if(!data.students.some(s=>s.id===studentId&&s.active&&!s.deleted))throw Error('Choose an active student.');
 if(!data.courses.some(c=>c.id===courseId&&c.active!==false))throw Error('Choose an active course.');
 const previous=courseEnrollment(data,studentId,courseId);
 if(active&&previous?.allModules===true&&data.enrollments.some(e=>e.studentId===studentId&&e.courseId===courseId&&e.autoPaymentSuspended))throw Error('Resolve the payment hold before restoring legacy full-course access.');
 return {...previous,id:key(studentId,courseId),studentId,courseId,allModules:previous?.allModules===true,membership:true,active,autoPaymentBlocked:false};
}

export function accessAfterModuleEnrollment(previous:Row|undefined,row:Row,allEnrollments:Row[]):Row{
 const otherActive=allEnrollments.some(e=>e.id!==row.id&&e.studentId===row.studentId&&e.courseId===row.courseId&&e.status==='active');
 const independent=previous?.active===true&&(previous.membership===true||previous.allModules===true);
 return {...previous,id:key(row.studentId,row.courseId),studentId:row.studentId,courseId:row.courseId,active:row.status==='active'||otherActive||independent};
}
