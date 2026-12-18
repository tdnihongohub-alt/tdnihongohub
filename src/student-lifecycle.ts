import type { Data,Row } from './domain';
import { currentModuleMember } from './student-roster';
import { today } from './domain';

const validDate=(date:unknown)=>typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date);
export function registrationDay(student:Row){return validDate(student.registeredOn)?student.registeredOn as string:'';}
export function deletionDay(student:Row){
 if(validDate(student.deletedOn))return student.deletedOn as string;
 if(student.deletedAt&&Number.isFinite(Date.parse(student.deletedAt)))return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(student.deletedAt));
 return '';
}
export function studentExistsOn(student:Row,date:string){
 const start=registrationDay(student),end=deletionDay(student);
 return (!start||date>=start)&&(!end||date<end)&&(!student.deleted||!!end);
}
export function attendanceMemberOn(data:Data,student:Row,module:Row,date:string){
 if(!studentExistsOn(student,date))return false;
 const enrollment=data.enrollments.find(e=>e.studentId===student.id&&e.batchId===module.id);
 if(enrollment?.joinedOn&&date<String(enrollment.joinedOn).slice(0,10))return false;
 if(enrollment?.endedOn&&date>=enrollment.endedOn)return false;
 if(date>=today())return currentModuleMember(data,student.id,module);
 if(data.attendance.some(a=>a.studentId===student.id&&a.batchId===module.id&&a.date===date))return true;
 if(enrollment&&(enrollment.status==='active'||student.deleted&&enrollment.statusBeforeDeletion==='active'))return true;
 const grant=data.courseAccess.find(a=>a.studentId===student.id&&a.courseId===module.courseId);
 return !!grant&&(grant.active===true||student.deleted&&grant.activeBeforeDeletion===true)&&(module.access!=='paid'&&!Number(module.monthlyFee)||grant.allModules===true);
}
export function registrationDayFromProfile(profile:Row,fallback=today()){
 if(!profile.registeredAt||!Number.isFinite(Date.parse(profile.registeredAt)))return fallback;
 return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(profile.registeredAt));
}
