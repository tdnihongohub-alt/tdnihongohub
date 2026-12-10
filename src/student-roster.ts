import { canOpenModule } from './course-enrollment';
import type { Data,Row } from './domain';

/** Membership is distinct from public visibility: anonymous readers are not roster students. */
export function currentCourseMember(data:Data,studentId:string,courseId:string){
 const student=data.students.find(row=>row.id===studentId);
 const course=data.courses.find(row=>row.id===courseId);
 if(!student?.active||student.deleted||!course||course.active===false||course.deleted||course.retiredAt)return false;
 const access=data.courseAccess.find(row=>row.studentId===studentId&&row.courseId===courseId);
 if(access?.active===true)return true;
 if(data.enrollments.some(row=>row.studentId===studentId&&row.courseId===courseId&&row.status==='active'))return true;
 if(access?.active===false)return false;
 return data.studentLinks.some(link=>link.studentId===studentId&&data.savedCourses.some(saved=>saved.uid===link.id&&saved.courseId===courseId));
}

export function currentModuleMember(data:Data,studentId:string,module:Row){
 return module.active!==false&&!module.deleted&&currentCourseMember(data,studentId,module.courseId)&&canOpenModule(data,studentId,module);
}
