import type { Row } from './domain';
export function lessonMonth(row:Row){return /^\d{4}-(0[1-9]|1[0-2])$/.test(row.lessonMonth||'')?row.lessonMonth as string:'';}
export function monthTitle(month:string){return month?new Date(month+'-01T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'Asia/Colombo'}):'Not assigned to a month';}
export function lessonMonths(rows:Row[]){return [...new Set(rows.map(lessonMonth).filter(Boolean))].sort().reverse();}
