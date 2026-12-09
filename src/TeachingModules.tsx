import { FestiveCorner } from './FestiveDecorations';
import { learningTasks, taskDone } from './learning-tasks';
import { modulePerformance } from './module-performance';
import { PerformanceBadge } from './ModulePerformance';
import { moduleColour, moduleColours } from './module-colour';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FolderOpen, LockKeyhole, Search } from 'lucide-react';
import { useApp } from './store';
import { Form, Modal, Empty } from './ui';
import { canOpenModule, paidModule } from './course-enrollment';
import { openFreeCourse } from './free-squads';
import { noticeRead, teachingModules } from './weekly-learning';
import { key, monthNow, today } from './domain';
import './weekly-learning.css';

export function ModuleCards({ teacher = false, courseId }: { teacher?: boolean; courseId?: string }) {
 const { data, identity, studentId, enroll, notify } = useApp();
 const [search, setSearch] = useState('');
 const [sort, setSort] = useState('title');
 const [accessFilter, setAccessFilter] = useState('all');
 const [assignModuleId, setAssignModuleId] = useState('');
 const available = teachingModules(data, studentId, identity?.uid || '', teacher, courseId);
 const previews = courseId && !teacher ? teachingModules(data, studentId, identity?.uid || '', true, courseId) : available;
 const modules = (courseId ? previews : data.courses.filter(c => c.active !== false && (teacher || available.some(m => m.courseId === c.id)) && (teacher || !openFreeCourse(c) || data.savedCourses.some(s => s.uid === identity?.uid && s.courseId === c.id) || data.courseAccess.some(a => a.studentId === studentId && a.courseId === c.id && a.active) || data.enrollments.some(e => e.studentId === studentId && e.courseId === c.id && e.status === 'active'))).map(c => ({ id: 'course:' + c.id, courseId: c.id, batchId: '', title: c.title, category: c.category, active: true })))
  .filter(m => `${m.title} ${m.category}`.toLowerCase().includes(search.toLowerCase()))
  .filter(m => !courseId || accessFilter === 'all' || (accessFilter === 'paid') === paidModule(data, data.batches.find(b => b.id === m.batchId)!))
  .sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title, undefined, { numeric: true }) : b.title.localeCompare(a.title, undefined, { numeric: true }));
 const assigningModule = data.batches.find(b => b.id === assignModuleId);
 const eligibleForModule = data.students.filter(s => s.active && !s.deleted && assigningModule && !canOpenModule(data, s.id, assigningModule));

 return <>
  <div className="module-tools"><label><Search size={17}/><input aria-label="Search courses or modules" placeholder="Search courses or modules" value={search} onChange={e => setSearch(e.target.value)}/></label><label>Sort<select aria-label="Sort modules" value={sort} onChange={e => setSort(e.target.value)}><option value="title">Title A–Z</option><option value="reverse">Title Z–A</option></select></label><span>{modules.length} {courseId ? modules.length === 1 ? 'module' : 'modules' : modules.length === 1 ? 'course' : 'courses'}</span></div>
  {courseId && <div className="module-access-tabs" role="group" aria-label="Filter modules by access">{[['all','All modules'],['free','Free modules'],['paid','Paid options']].map(([value,label])=><button type="button" key={value} className={accessFilter===value?'active':''} onClick={()=>setAccessFilter(value)}>{label}</button>)}</div>}
  <div className="teaching-module-grid">{modules.map((m, i) => {
   const course = data.courses.find(c => c.id === m.courseId);
   const module = m.batchId ? data.batches.find(b => b.id === m.batchId) : undefined;
   const paid = module ? paidModule(data,module) : false;
   const accessible = teacher || !module || canOpenModule(data,studentId,module);
   const tasks = accessible ? learningTasks(data, m.courseId, m.batchId, studentId, teacher) : [];
   const done = tasks.filter(t => taskDone(data, identity?.uid || '', studentId, t)).length;
   const performance = !teacher && accessible && module ? modulePerformance(data,studentId,module.id) : null;
   const notices = [...data.announcements.filter(a => a.batchId === m.batchId).map(row => ({ row, kind: 'announcement' as const })), ...data.sessions.filter(s => s.batchId === m.batchId && s.date >= today()).map(row => ({ row, kind: 'session' as const }))].filter(n => !noticeRead(data, identity?.uid || '', n.row, n.kind));
   return <div className={`teaching-module-card module-tone-${i % 4}`} data-module-colour={m.batchId ? moduleColour(module) : moduleColours[i % moduleColours.length]} key={m.id}>
    <Link className="module-card-link" to={`${teacher ? '/teacher/modules/' : '/student/course/'}${m.courseId}${m.batchId ? `?batch=${m.batchId}` : ''}`}>
     <div className="module-cover"><FestiveCorner/><span>{m.category} · {courseId ? 'MODULE' : 'COURSE'}</span><FolderOpen size={23}/><h2>{m.title}</h2></div>
     <div className="module-card-body"><strong>{m.title}</strong>{m.batchId && <small>{course?.title}</small>}{paid && <span className="module-paid-label"><LockKeyhole size={14}/> Paid {courseId ? 'module' : 'course'} · teacher assigned</span>}{!paid&&courseId&&<span className="module-free-label">Free for course followers</span>}{accessible?<span className="module-card-detail">{tasks.length} activities{teacher ? '' : ` · ${done} complete`}{!teacher && notices.length > 0 && <b className="module-count">{notices.length} new</b>}</span>:<span className="module-card-detail">{paid?'Lessons and activities unlock after your teacher assigns you.':'Save this free course to open lessons and activities.'}</span>}{!teacher && accessible && performance?.hasEvidence && <><span className="module-card-badge"><PerformanceBadge band={performance.band} compact/><small>{performance.percent}% module performance</small></span><progress className="performance-card-progress" aria-label={`${m.title} badge progress`} value={performance.percent} max={100}/></>}<span className="module-card-open">{accessible ? courseId ? 'Open module' : 'Open course' : paid?'View paid option':'Follow free course'}<ArrowUpRight size={16}/></span></div>
    </Link>
    {teacher && paid && module && <button type="button" className="module-assign-button" onClick={() => setAssignModuleId(module.id)}>Assign student to module</button>}
   </div>;
  })}</div>
  {!modules.length && <Empty title="No class folders found">{teacher ? 'Create courses and modules to organize your teaching.' : 'Your approved classes will appear here. Each class has its own lessons and materials.'}</Empty>}
  {teacher && assigningModule && <Modal title={`Assign paid module · ${assigningModule.name}`} onClose={() => setAssignModuleId('')}>
   {eligibleForModule.length ? <Form key={assignModuleId} fields={[{name:'studentId',label:'Student',type:'select',required:true,options:[{value:'',label:'Choose a student'},...eligibleForModule.map(s=>({value:s.id,label:`${s.fullName} · ${s.id}`}))]}]} extra={<p className="form-note">Only this paid module will unlock. The student does not need to accept again. Existing attendance and payment records stay connected.</p>} onCancel={()=>setAssignModuleId('')} onSave={async values=>{const previous=data.enrollments.find(e=>e.studentId===values.studentId&&e.batchId===assignModuleId);await enroll({...previous,id:key(values.studentId,assignModuleId),studentId:values.studentId,batchId:assignModuleId,courseId:assigningModule.courseId,status:'active',joinedOn:previous?.joinedOn||today(),billingStartMonth:previous?.billingStartMonth||monthNow()});setAssignModuleId('');notify('Paid module assigned to student.');}} submit="Assign paid module"/>:<div className="pad"><p>All active students already have access, or there are no active student records.</p><button className="button" onClick={()=>setAssignModuleId('')}>Close</button></div>}
  </Modal>}
 </>;
}

export function TeachingModules() { return <><div className="module-page-head"><div><span className="eyebrow">YOUR TEACHING SPACE</span><h1>Courses</h1></div><Link className="button" to="/teacher/classes">Manage courses & modules</Link></div><ModuleCards teacher/></>; }
