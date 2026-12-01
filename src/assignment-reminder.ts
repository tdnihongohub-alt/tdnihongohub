import type { Row } from './domain';
import { assignmentDeadline } from './assignment-scheduling';

export function nextAssignment<T extends Row>(assignments:T[],now=Date.now()):T|undefined{
 return assignments.slice().sort((a,b)=>{
  const priority=(row:Row)=>{const deadline=assignmentDeadline(row);return deadline>now?0:deadline?1:2;};
  const first=priority(a),second=priority(b);
  if(first!==second)return first-second;
  const aDeadline=assignmentDeadline(a),bDeadline=assignmentDeadline(b);
  return first===1?bDeadline-aDeadline:first===2?String(a.title||'').localeCompare(String(b.title||'')):aDeadline-bDeadline;
 })[0];
}

export function assignmentTimeLeft(row:Row,now=Date.now()){
 const deadline=assignmentDeadline(row);
 if(!deadline)return 'Available anytime';
 const remaining=deadline-now;
 if(remaining<=0)return 'Deadline passed';
 const minutes=Math.ceil(remaining/60000);
 if(minutes<60)return `${minutes} min left`;
 const hours=Math.floor(minutes/60),days=Math.floor(hours/24);
 return days?`${days}d ${hours%24}h left`:`${hours}h ${minutes%60}m left`;
}
