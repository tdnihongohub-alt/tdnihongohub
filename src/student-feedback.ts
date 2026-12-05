import type { Row } from './domain';
export type StudentFeedbackEntry={id:string;name:string;course:string;quote:string;published:boolean;createdAt:string};
export const studentFeedbackLimit=2000;
export function studentFeedback(row?:Row|null):StudentFeedbackEntry[]{
 return Array.isArray(row?.entries)?row.entries.filter((entry:unknown):entry is StudentFeedbackEntry=>!!entry&&typeof entry==='object'&&typeof (entry as StudentFeedbackEntry).id==='string'&&typeof (entry as StudentFeedbackEntry).quote==='string'):[];
}
export function validateStudentFeedback(values:Record<string,unknown>,id:string,createdAt=new Date().toISOString()):StudentFeedbackEntry{
 const name=String(values.name||'').trim(),course=String(values.course||'').trim(),quote=String(values.quote||'').trim();
 if(!name||name.length>80)throw Error('Add a display name of up to 80 characters.');
 if(!quote||quote.length>studentFeedbackLimit)throw Error(`Add feedback of up to ${studentFeedbackLimit.toLocaleString('en-US')} characters.`);
 if(course.length>100)throw Error('Shorten the course label.');
 return {id,name,course,quote,published:values.published!==false,createdAt};
}
