import { learningTasks, taskDone } from './learning-tasks';
import { moduleColour, moduleColours } from './module-colour';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FolderOpen, LockKeyhole, Search } from 'lucide-react';
import { useApp } from './store';
import { Form, Modal, Empty } from './ui';
import { courseEnrollmentRow } from './course-enrollment';
import { noticeRead, teachingModules } from './weekly-learning';
import { today } from './domain';
import './weekly-learning.css';

export function ModuleCards({ teacher = false, courseId }: { teacher?: boolean; courseId?: string }) {
 const { data, identity, studentId, save, notify } = useApp();
 const [search, setSearch] = useState('');
 const [sort, setSort] = useState('title');
 const [assignCourseId, setAssignCourseId] = useState('');
 const available = teachingModules(data, studentId, identity?.uid || '', teacher, courseId);
 const modules = (courseId ? available : data.courses.filter(c => c.active !== false && (teacher || available.some(m => m.courseId === c.id))).map(c => ({ id: 'course:' + c.id, courseId: c.id, batchId: '', title: c.title, category: c.category, active: true })))
  .filter(m => teacher || !m.batchId || learningTasks(data, m.courseId, m.batchId, studentId).length > 0)
  .filter(m => `${m.title} ${m.category}`.toLowerCase().includes(search.toLowerCase()))
  .sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title, undefined, { numeric: true }) : b.title.localeCompare(a.title, undefined, { numeric: true }));
 const assigningCourse = data.courses.find(c => c.id === assignCourseId);
 const eligibleStudents = data.students.filter(s => s.active && !s.deleted && !data.courseAccess.some(a => a.studentId === s.id && a.courseId === assignCourseId && a.active && a.allModules));

 return <>
  <div className="module-tools"><label><Search size={17}/><input aria-label="Search courses or modules" placeholder="Search courses or modules" value={search} onChange={e => setSearch(e.target.value)}/></label><label>Sort<select aria-label="Sort modules" value={sort} onChange={e => setSort(e.target.value)}><option value="title">Title A–Z</option><option value="reverse">Title Z–A</option></select></label><span>{modules.length} {courseId ? modules.length === 1 ? 'module' : 'modules' : modules.length === 1 ? 'course' : 'courses'}</span></div>
  <div className="teaching-module-grid">{modules.map((m, i) => {
   const course = data.courses.find(c => c.id === m.courseId);
   const module = m.batchId ? data.batches.find(b => b.id === m.batchId) : undefined;
   const paid = course?.access === 'paid' || Number(module?.monthlyFee || 0) > 0;
   const tasks = learningTasks(data, m.courseId, m.batchId, studentId, teacher);
   const done = tasks.filter(t => taskDone(data, identity?.uid || '', studentId, t)).length;
   const notices = [...data.announcements.filter(a => a.batchId === m.batchId).map(row => ({ row, kind: 'announcement' as const })), ...data.sessions.filter(s => s.batchId === m.batchId && s.date >= today()).map(row => ({ row, kind: 'session' as const }))].filter(n => !noticeRead(data, identity?.uid || '', n.row, n.kind));
   return <div className={`teaching-module-card module-tone-${i % 4}`} data-module-colour={m.batchId ? moduleColour(module) : moduleColours[i % moduleColours.length]} key={m.id}>
    <Link className="module-card-link" to={`${teacher ? '/teacher/modules/' : '/student/course/'}${m.courseId}${m.batchId ? `?batch=${m.batchId}` : ''}`}>
     <div className="module-cover"><span>{m.category} · {courseId ? 'MODULE' : 'COURSE'}</span><FolderOpen size={23}/><h2>{m.title}</h2></div>
     <div className="module-card-body"><strong>{m.title}</strong>{m.batchId && <small>{course?.title}</small>}{paid && <span className="module-paid-label"><LockKeyhole size={14}/> Paid {courseId ? 'module' : 'course'} · teacher assigned</span>}<span className="module-card-detail">{tasks.length} activities{teacher ? '' : ` · ${done} complete`}{!teacher && notices.length > 0 && <b className="module-count">{notices.length} new</b>}</span>{!teacher && <progress aria-label={`${m.title} activity progress`} value={done} max={tasks.length || 1}/>}<span className="module-card-open">{courseId ? 'Open module' : 'Open course'}<ArrowUpRight size={16}/></span></div>
    </Link>
    {teacher && paid && <button type="button" className="module-assign-button" onClick={() => setAssignCourseId(m.courseId)}>Assign student to course</button>}
   </div>;
  })}</div>
  {!modules.length && <Empty title="No class folders found">{teacher ? 'Create courses and modules to organize your teaching.' : 'Your approved classes will appear here. Each class has its own lessons and materials.'}</Empty>}
  {teacher && assigningCourse && <Modal title={`Assign student · ${assigningCourse.title}`} onClose={() => setAssignCourseId('')}>
   {eligibleStudents.length ? <Form key={assignCourseId} fields={[{ name: 'studentId', label: 'Student', type: 'select', required: true, options: [{ value: '', label: 'Choose a student' }, ...eligibleStudents.map(s => ({ value: s.id, label: `${s.fullName} · ${s.id}` }))] }]} extra={<p className="form-note">This gives the student access to all active modules in {assigningCourse.title}. No student acceptance step is required. Their sign-in account must be linked to their student record.</p>} onCancel={() => setAssignCourseId('')} onSave={async values => { await save('courseAccess', courseEnrollmentRow(data, values.studentId, assignCourseId)); setAssignCourseId(''); notify('Student assigned. All active course modules are available.'); }} submit="Assign student"/> : <div className="pad"><p>All active students already have access to this course, or no active student records are available.</p><button className="button" onClick={() => setAssignCourseId('')}>Close</button></div>}
  </Modal>}
 </>;
}

export function TeachingModules() { return <><div className="module-page-head"><div><span className="eyebrow">YOUR TEACHING SPACE</span><h1>Courses</h1></div><Link className="button" to="/teacher/classes">Manage courses & modules</Link></div><ModuleCards teacher/></>; }
