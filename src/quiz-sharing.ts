import { siteOrigin } from './search-metadata';
export type QuizShareTarget={kind:'assignment';id:string;public?:boolean}|{kind:'monthly';id:string}|{kind:'practice';courseId:string;topic?:string}|{kind:'lesson';id:string;courseId:string;batchId?:string};
export function quizSharePath(target:QuizShareTarget){
 const id=target.kind==='practice'?target.courseId:target.id;
 if(!id?.trim()||/[\x00-\x1f]/.test(id))throw Error('Save the quiz before sharing its link.');
 if(target.kind==='assignment')return target.public?`/share/quiz/${encodeURIComponent(id)}`:`/student/assignments?assignment=${encodeURIComponent(id)}`;
 if(target.kind==='monthly')return `/student/check-level/${encodeURIComponent(id)}`;
 if(target.kind==='lesson')return `/share/lesson/${encodeURIComponent(id)}`;
 return `/student/quizzes/${encodeURIComponent(id)}${target.topic?`?topic=${encodeURIComponent(target.topic)}`:''}`;
}
export function quizShareUrl(target:QuizShareTarget){return siteOrigin+quizSharePath(target);}
