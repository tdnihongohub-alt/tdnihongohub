import { lessonMonth,lessonMonths,monthTitle } from './lesson-months';
import { PersonalDayWork } from './PersonalDayWork';
import { PerformanceRankings } from './PerformanceRankings';
import { DailyLearningPlan } from './DailyLearningPlan';
import { AttendanceHistoryTable } from './AttendanceTable';
import { LessonsMaterialsTable } from './LessonsMaterialsTable';
import { visibleSyllabus,syllabusConfig } from './syllabus-management';
import { StudyPlanner } from './StudyPlanner';
import { populatedModuleTabs } from './module-tabs';
import { CopyFlashcardLink } from './CopyFlashcardLink';
import { FlashcardEditor,FlashcardPlayer } from './KanjiFlashcards';
import { Syllabus } from './Syllabus';
import { DuplicateTopic,PublishTopic } from './DuplicateTopic';
import { CopyQuizLink } from './CopyQuizLink';
import { useEffect,useState } from 'react';
import { Link,useParams,useSearchParams } from 'react-router-dom';
import { BookOpen,CalendarDays,ClipboardCheck,Clock3,FileText,LockKeyhole,Play,Plus,Video } from 'lucide-react';
import { useApp } from './store';
import { Badge,Editor,Empty,Modal,OutLink } from './ui';
import { key,percent,readable,studentName,today,uid } from './domain';
import type { Row } from './domain';
import { canOpenModule, paidModule } from './course-enrollment';
import { openFreeCourse } from './free-squads';
import { assignmentSection,cultureTopicGroups,moduleLessons,nextWeekNumber,noticeRead,noticeReceipt,sectionLabel,weekGroups } from './weekly-learning';
import { learningTasks,lessonMaterialTasks,sortLearning,taskDone } from './learning-tasks';
import { modulePerformance } from './module-performance';
import { ModulePerformanceSummary } from './ModulePerformance';
import { topicPublicationStatus } from './topic-duplication';
import { topicAssignments } from './topic-duplication';
import { culturePdfPlan } from './culture-pdf-pack';
import type { LearningTask } from './learning-tasks';
import { assignmentDeadline,assignmentReleased,scheduleLabel,usesQuestionResponses } from './assignment-scheduling';
import { assignmentForStudent } from './assignment-audience';
import { assignmentTimeLeft,nextAssignment } from './assignment-reminder';
import { ModuleCards } from './TeachingModules';
import { ModuleAttendanceRegister } from './ModuleAttendanceRegister';
import { LessonNote } from './LessonNote';
import { LessonMedia,ComingSoon } from './LessonMedia';
import { LessonEditor } from './LessonEditor';
import { AssignmentEditor } from './AssignmentEditor';
import { DeleteLessonButton } from './DeleteLessonButton';
import { DeleteAssignmentButton } from './DeleteAssignmentButton';
import { RemoveRecordingButton } from './RemoveRecordingButton';
import { recordingThumbnail } from './lesson-content';
import { TransferActivity } from './TransferActivity';
import { TransferModule } from './TransferModule';
import { BulkLessonDialog,type BulkLessonAction } from './BulkLessonDialog';
import { bulkLessonLimit } from './bulk-lesson-actions';
import './weekly-learning.css';
import './bulk-lesson-actions.css';

export function WeeklyClass({teacher=false}:{teacher?:boolean}){
 const {id=''}=useParams(),[params,setParams]=useSearchParams();
 const {data,identity,studentId,batch,notify,readUpdates,refresh}=useApp();
 const batchId=params.get('batch')||data.lessons.find(l=>l.id===params.get('lesson')&&l.courseId===id)?.batchId||'';
 const course=data.courses.find(c=>c.id===id),delivery=data.batches.find(b=>b.id===batchId&&b.courseId===id);
 const allowed=teacher||!!course&&(openFreeCourse(course)||data.courseAccess.some(a=>a.studentId===studentId&&a.courseId===id&&a.active))&&(!batchId||!!delivery&&canOpenModule(data,studentId,delivery));
 const [addingNote,setAddingNote]=useState(false);
 const [dayPlan,setDayPlan]=useState<{tasks:LearningTask[];title:string;week?:string}|null>(null);
 const [lessonEdit,setLessonEdit]=useState<Row|undefined|null>(null),[workEdit,setWorkEdit]=useState<Row|undefined|null>(null);
 const [sectionAnchor,setSectionAnchor]=useState<Row|undefined>();
 const [newLesson,setNewLesson]=useState(''),[newKind,setNewKind]=useState('assignment');
 const [watching,setWatching]=useState<Row|null>(null),[announcementEdit,setAnnouncementEdit]=useState<Row|undefined|null>(null);
 const [topicCopy,setTopicCopy]=useState<Row[]|null>(null),[topicPublish,setTopicPublish]=useState<Row[]|null>(null);
 const [copy,setCopy]=useState<{row:Row;table:'lessons'|'assignments'}|null>(null);
 const [transferModule,setTransferModule]=useState(false);const [syllabusTransfer,setSyllabusTransfer]=useState<Row[]|null>(null);
 const [flashcardEdit,setFlashcardEdit]=useState<{lesson:Row;deckId?:string}|null>(null),[flashcardPlay,setFlashcardPlay]=useState<{lesson:Row;deckId?:string}|null>(null),[newSectionType,setNewSectionType]=useState('week');
 const [selectedLessonIds,setSelectedLessonIds]=useState<Set<string>>(()=>new Set());
 const [bulkAction,setBulkAction]=useState<BulkLessonAction|null>(null);
 useEffect(()=>{setSelectedLessonIds(new Set());setBulkAction(null);},[id,batchId,params.get('month')]);
 const [sort,setSort]=useState('order'),[expand,setExpand]=useState(false),[busy,setBusy]=useState(false),[showPast,setShowPast]=useState(false);
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer);},[]);
 const cultureModule=delivery?.cultureSyllabusEdition==='2026-11-29'&&delivery?.learningLayout!=='monthly';
 const lessons=sortLearning(moduleLessons(data,id,batchId,studentId,teacher),sort);
 const monthly=delivery?.learningLayout==='monthly',months=lessonMonths(lessons),chosenMonth=params.get('month')||(monthly?(months[0]||'unassigned'):'all');
 const displayLessons=chosenMonth==='all'?lessons:lessons.filter(row=>lessonMonth(row)===(chosenMonth==='unassigned'?'':chosenMonth));
 const groups=cultureModule?cultureTopicGroups(displayLessons):weekGroups(displayLessons);
 const [assignMonth,setAssignMonth]=useState(today().slice(0,7));
 const tableLessons=cultureModule?groups.flatMap(group=>group.lessons.length?group.lessons.map(row=>({...row,subtopics:row.subtopics||(cultureTopicGroups([]).find(topic=>topic.number===group.number)?.subtopics||[])})):teacher?[{id:'culture-outline-'+group.number,title:group.title,courseId:id,batchId,weekNumber:group.number,weekTitle:group.title,sectionType:'topic',subtopics:(cultureTopicGroups([]).find(topic=>topic.number===group.number)?.subtopics||[]),outlineOnly:true}]:[]):displayLessons;
 const selectedLessons=lessons.filter(l=>selectedLessonIds.has(l.id));
 function toggleLessonSelection(lessonId:string){setSelectedLessonIds(previous=>{const visible=new Set(lessons.map(l=>l.id)),next=new Set([...previous].filter(id=>visible.has(id)));if(next.has(lessonId))next.delete(lessonId);else if(next.size<bulkLessonLimit)next.add(lessonId);return next;});}
 const tasks=learningTasks(data,id,batchId,studentId,teacher,now);
 const flat=delivery?.learningLayout==='flat';
 const weekly=!flat&&groups.length>0&&groups.every(g=>g.label==='Week');
 const requested=params.get('tab')||'weeks',requestedTab=requested==='homework'?'assignments':requested==='culture'?'weeks':requested;
 const visibleTopics=visibleSyllabus(lessons,id,syllabusConfig(data.settings,id,batchId),delivery).filter(row=>teacher||row.published);const populated=populatedModuleTabs(data,id,batchId,lessons,tasks,studentId).filter(value=>value!=='syllabus'||visibleTopics.length>0);if(visibleTopics.length&&!populated.includes('syllabus'))populated.push('syllabus');if(tasks.length)populated.push('study');
 const tab=teacher||populated.includes(requestedTab)?requestedTab:populated[0]||'weeks';
 const tableView=tab==='weeks'&&params.get('lessonView')==='table';
 const flatList=tab!=='weeks'||(!cultureModule&&flat);
 const shown=tasks.filter(task=>tab==='weeks'&&(task.kind!=='assignment'||task.row.kind!=='form')||tab==='recordings'&&task.kind==='recording'||tab==='assignments'&&task.kind==='assignment'&&task.row.kind!=='form'||tab==='quizzes'&&task.kind==='assignment'&&task.row.kind==='form'||tab==='tutes'&&['material','notes'].includes(task.kind));
 const sorted=shown.slice().sort((a,b)=>sort==='title'?a.title.localeCompare(b.title,undefined,{numeric:true}):sort==='newest'?String(b.row.createdAt||b.id).localeCompare(String(a.row.createdAt||a.id)):sort==='deadline'?Number(a.row.deadlineAt||Infinity)-Number(b.row.deadlineAt||Infinity):0);
 const nextWork=nextAssignment(tasks.filter(t=>t.kind==='assignment'&&!taskDone(data,identity?.uid||'',studentId,t)).map(t=>t.row),now);
 const done=tasks.filter(t=>taskDone(data,identity?.uid||'',studentId,t)).length;
 const performance=!teacher&&batchId?modulePerformance(data,studentId,batchId,now):null;
 const timetable=(teacher?'/teacher/schedule':'/student/schedule')+'?course='+encodeURIComponent(id);
 const announcements=data.announcements.filter(a=>a.courseId===id&&(!a.batchId||a.batchId===batchId)).slice().reverse();
 const sessions=data.sessions.filter(s=>batchId&&s.batchId===batchId&&(showPast||s.date>=today())).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 useEffect(()=>{
  if(teacher||!allowed||!identity?.verified)return;
  const kind=tab==='announcements'?'announcement':tab==='schedule'?'session':null;
  if(!kind)return;
  const rows=kind==='announcement'?announcements:sessions;
  const unread=rows.filter(row=>!noticeRead(data,identity.uid,row,kind));
  if(unread.length)readUpdates(unread.map(row=>noticeReceipt(identity.uid,kind,row,id)));
 },[teacher,allowed,identity?.uid,tab,data.contentReads,data.sessions,data.announcements]);
 useEffect(()=>{const lesson=lessons.find(l=>l.id===params.get('lesson'));if(lesson?.recordingUrl)setWatching(lesson);if(lesson&&allowed&&params.get('flashcards'))setFlashcardPlay({lesson,deckId:params.get('flashcards')!});},[params.get('lesson'),params.get('flashcards'),allowed]);
 if(!teacher&&course?.published&&delivery?.active&&!allowed&&paidModule(data,delivery))return <div className="module-locked-preview"><LockKeyhole size={30}/><span className="eyebrow">PAID MODULE · TEACHER ASSIGNED</span><h1>{delivery.name}</h1><p>This module’s lessons, recordings and quizzes are available after your teacher assigns you. You can still explore the free modules in {course.title}.</p><div className="actions"><Link className="button primary" to={`/student/course/${id}`}>Browse free modules</Link><Link className="button" to={`/courses/${id}`}>About this course</Link></div></div>;
 if(!teacher&&course?.published&&delivery?.active&&!allowed&&openFreeCourse(course))return <div className="module-locked-preview"><BookOpen size={30}/><span className="eyebrow">FREE COURSE</span><h1>{delivery.name}</h1><p>Follow {course.title} to open this free module and keep it in your student space.</p><div className="actions"><Link className="button primary" to={`/courses/${id}`}>Follow free course</Link><Link className="button" to={`/student/course/${id}`}>Browse modules</Link></div></div>;
 if(!course||!allowed||batchId&&!delivery)return <Empty title="This class needs teacher approval">{!teacher&&params.get('lesson')&&<p><Link className="text-link" to={`/share/lesson/${encodeURIComponent(params.get('lesson')!)}`}>Open the shared lesson without enrolling →</Link></p>}<Link to={teacher?'/teacher/modules':'/student/classes'}>Back to courses</Link></Empty>;
 if(!batchId&&!params.has('shared')&&data.batches.some(b=>b.courseId===id))return <><Link className="text-link" to={teacher?'/teacher/modules':'/student/classes'}>Back to courses</Link><header className="weekly-module-banner"><h1>{course.title}</h1><p>Choose a module to open its lessons and activities.</p><Link className="button primary" to={timetable}>Course timetable</Link><Link className="button" to="?shared=1">Shared course materials</Link></header><ModuleCards teacher={teacher} courseId={id}/></>;
 function createWork(lessonId='',kind='assignment'){setNewLesson(lessonId);setNewKind(kind);setWorkEdit(undefined);}
 async function mark(items:LearningTask[],complete:boolean){
  setBusy(true);
  try{
   const changes=items.map(t=>({table:'taskProgress' as const,row:{id:key(identity!.uid,batchId,t.id),uid:identity!.uid,taskId:t.id,kind:t.kind,recordId:t.recordId,courseId:id,batchId,complete}}));
   for(let i=0;i<changes.length;i+=4)await batch(changes.slice(i,i+4));
  }catch(e){notify((e as Error).message);}finally{setBusy(false);}
 }
 function taskRow(t:LearningTask,index:number){
  const checked=taskDone(data,identity?.uid||'',studentId,t);
  return <div className={'weekly-resource activity-tone-'+index%6+(teacher?' teacher-activity-row':'')} key={t.id}>
   {!teacher&&<input type="checkbox" aria-label={'Complete '+t.title} checked={checked} disabled={busy} onChange={e=>void mark([t],e.target.checked)}/>}
   {t.kind==='recording'&&recordingThumbnail(t.row)?<img className="weekly-recording-thumb" src={recordingThumbnail(t.row)} alt=""/>:t.kind==='assignment'?<ClipboardCheck size={20}/>:t.kind==='recording'?<Video size={20}/>:<FileText size={20}/>}
   <div><strong>{t.title}</strong><small>{t.kind==='assignment'?(t.row.kind==='form'?'Quiz':'Assignment / homework')+(assignmentSection(data,t.row)?' · '+assignmentSection(data,t.row):'')+' · '+scheduleLabel(assignmentDeadline(t.row)):t.kind==='recording'?'Lesson recording':t.kind==='flashcards'?'Flashcard practice':t.kind==='notes'?'Typed notes':'Lesson material'}{teacher&&(t.kind==='flashcards'?!t.flashcardPublished:!t.row.published)?' · Draft':''}</small>{t.kind==='notes'&&<LessonNote lesson={t.row}/>}</div>
   {t.kind==='flashcards'?<button className="button small" onClick={()=>setFlashcardPlay({lesson:t.row,deckId:t.flashcardId})}>Practise cards</button>:t.kind==='assignment'?(teacher?<button className="button small" onClick={()=>setWorkEdit(t.row)}>{t.row.kind==='form'?'Edit quiz':'Edit homework'}</button>:<Link className="button small" to={'/student/assignments?assignment='+encodeURIComponent(t.recordId)}>Open</Link>):t.kind==='recording'?<button className="button small" onClick={()=>setWatching(t.row)}><Play size={14}/>Watch</button>:t.url?<OutLink className="button small" url={t.url}>Open tute</OutLink>:null}
   {teacher&&t.kind!=='assignment'&&<button className="text-link" onClick={()=>t.kind==='flashcards'?setFlashcardEdit({lesson:t.row,deckId:t.flashcardId}):setLessonEdit(t.row)}>Edit</button>}
   {teacher&&t.kind==='flashcards'&&<CopyFlashcardLink deckId={t.flashcardId||t.recordId}/>}
   {teacher&&t.kind==='recording'&&<button className="button small" onClick={()=>{setAddingNote(true);setSectionAnchor(undefined);setLessonEdit(t.row);}}>Add note</button>}
   {teacher&&t.kind==='recording'&&<RemoveRecordingButton lesson={t.row} batchId={batchId}/>}
   {teacher&&t.kind==='assignment'&&<CopyQuizLink target={{kind:'assignment',id:t.recordId}} title={t.title} label={usesQuestionResponses(t.row)?'Copy quiz link':'Copy assignment link'}/>} {teacher&&<button className="text-link" onClick={()=>setCopy({row:t.row,table:t.kind==='assignment'?'assignments':'lessons'})}>{t.kind==='flashcards'?'Copy lesson & sets':'Transfer / copy'}</button>}{teacher&&t.kind==='assignment'&&<DeleteAssignmentButton assignment={t.row}/>}
  </div>;
 }

 const academic=['weeks','recordings','assignments','quizzes','tutes'].includes(tab);
 return <>
  <Link className="text-link" to={(teacher?'/teacher/modules/':'/student/course/')+id}>Back to {course.title}</Link>
  <header className="weekly-module-banner"><span>{course.category} · {course.title}</span><h1>{delivery?.name||course.title}</h1>
   <Link className="button" to={timetable}>Course timetable</Link>{tasks.length>0&&<button type="button" className="button" onClick={()=>setDayPlan({tasks,title:delivery?.name||course.title})}>{teacher?'Plan weekly work':'🌱 Plan my week'}</button>}
   {teacher&&<div className="actions"><button className="button" onClick={()=>{setNewSectionType('week');setSectionAnchor(undefined);setLessonEdit(undefined);}}><Plus size={15}/>Add {weekly?'week':'lesson'}</button><button className="button primary" onClick={()=>createWork()}>Create assignment</button><button className="button" onClick={()=>createWork('','form')}>Create quiz</button>{delivery&&<><button className="button" onClick={()=>setTransferModule(true)}>Transfer whole module</button><Link className="button" to={'/teacher/classes?view=batches&edit='+batchId}>Module layout & colour</Link></>}</div>}
  </header>
  {teacher&&batchId&&<PerformanceRankings batchId={batchId}/>}
  {!teacher&&performance?.hasEvidence&&<ModulePerformanceSummary record={performance} ranking={data.studentAlerts.find(a=>a.kind==='performance'&&a.studentId===studentId&&a.batchId===batchId&&a.state==='active')} celebrate compact completed={done} total={tasks.length}/>}
  {!teacher&&!performance?.hasEvidence&&tasks.length>0&&<div className="weekly-progress"><div><strong>Your learning progress</strong><span>{done} of {tasks.length} tasks complete · {Math.round(done/tasks.length*100)}%</span></div><progress aria-label="Learning progress" value={done} max={tasks.length}/><small>Tick each recording, assignment, quiz or material as you complete it.</small></div>}
  <nav className="weekly-tabs" aria-label="Class module sections">{[['weeks',flat&&!cultureModule?'Activities':weekly?'Weekly lessons':'Lessons & materials'],['recordings','Lesson recordings'],['assignments','Assignments & homework'],['quizzes','Quizzes'],['tutes','Tutes & notes'],['syllabus','Syllabus'],['flashcards','Flashcards'],['announcements','Announcements'],['schedule','Class schedule'],['attendance','Attendance'],['study','Daily work & goals']].filter(([value])=>teacher||populated.includes(value)||value==='study'&&data.studyPlans.some(plan=>plan.batchId===batchId&&plan.published)).map(([value,label])=><button key={value} className={tab===value?'active':''} onClick={()=>{const next=new URLSearchParams(params);next.set('tab',value);setParams(next);}}>{label}{!teacher&&['announcements','schedule'].includes(value)&&(()=>{const kind=value==='announcements'?'announcement':'session';const rows=kind==='announcement'?announcements:sessions;const count=rows.filter(row=>!noticeRead(data,identity!.uid,row,kind)).length;return count?<b className="module-count">{count}</b>:null;})()}</button>)}</nav>
  {!teacher&&tab==='weeks'&&nextWork&&<div className="module-update-alert" role="status"><Clock3 size={18}/><span><strong>Next {nextWork.kind==='form'?'quiz':'assignment'}:</strong> {nextWork.title} · {assignmentTimeLeft(nextWork,now)}{assignmentDeadline(nextWork)?` · Due ${scheduleLabel(assignmentDeadline(nextWork))}`:''}</span><button className="text-link" onClick={()=>{const next=new URLSearchParams(params);next.set('tab',nextWork.kind==='form'?'quizzes':'assignments');setParams(next);}}>View {nextWork.kind==='form'?'quizzes':'assignments'} →</button></div>}
  {academic&&<>
   {teacher&&<p className="form-note">This class is selected automatically. Choose a lesson or publish an activity directly in this module.</p>}<div className="weekly-section-heading"><h2>{tab==='weeks'?(flat&&!cultureModule?'Activities':weekly?'Weekly lessons':'Lessons & materials'):tab==='assignments'?'Assignments & homework':tab==='recordings'?'Lesson recordings':tab==='quizzes'?'Quizzes':'Tutes & notes'}</h2><div className="actions"><label>Sort <select aria-label="Sort activities" value={sort} onChange={e=>setSort(e.target.value)}><option value="order">Lesson order</option><option value="title">Title A–Z</option><option value="newest">Newest first</option><option value="deadline">Deadline</option></select></label>{tab==='weeks'&&<div className="lesson-view-switch" role="group" aria-label="Lessons display">{[['grouped','Grouped'],['table','Table']].map(([value,label])=><button type="button" key={value} aria-pressed={tableView?value==='table':value==='grouped'} onClick={()=>{const next=new URLSearchParams(params);next.set('lessonView',value);setParams(next);}}>{label}</button>)}</div>}{!tableView&&!flatList&&<button className="text-link" onClick={()=>setExpand(!expand)}>{expand?'Collapse all':'Expand all'}</button>}</div></div>
   {tab==='weeks'&&(monthly||months.length>0||teacher)&&<div className="toolbar lesson-month-toolbar"><label>View month<select aria-label="View lesson month" value={chosenMonth} onChange={event=>{const next=new URLSearchParams(params);next.set('month',event.target.value);setParams(next);}}><option value="all">All months</option>{months.map(month=><option key={month} value={month}>{monthTitle(month)}</option>)}<option value="unassigned">Not assigned to a month</option></select></label>{teacher&&<><label>Month for selected lessons<input type="month" aria-label="Month for selected lessons" value={assignMonth} onChange={e=>setAssignMonth(e.target.value)}/></label><button type="button" className="button small" disabled={!selectedLessons.length||!assignMonth||busy} onClick={async()=>{setBusy(true);try{await batch(selectedLessons.map(row=>({table:'lessons' as const,row:{...row,lessonMonth:assignMonth}})));notify('Selected lessons organized into '+monthTitle(assignMonth)+'.');setSelectedLessonIds(new Set());}catch(error){notify((error as Error).message);}finally{setBusy(false);}}}>Assign selected to month</button><small>Choose “Month → week → lessons” in Module layout & colour for a monthly class structure.</small></>}</div>}
   {cultureModule&&teacher&&tab==='weeks'&&<div className="culture-syllabus-summary"><strong>Japanese Culture · 24 topics</strong><span>11 culture categories · 12 festival months · Revision</span><button className="button small" type="button" disabled={busy} onClick={async()=>{setBusy(true);try{const changes=culturePdfPlan(data,batchId);if(!changes.length){notify('The Culture PDF drafts are already prepared.');return;}await batch(changes);notify(`Prepared ${changes.filter(change=>change.table==='assignments').length} draft quizzes and ${changes.filter(change=>change.table==='lessonNotes').length} draft notes in their Culture topics.`);}catch(error){notify((error as Error).message);}finally{setBusy(false);}}}>Prepare PDF notes & draft quizzes</button></div>}
   {teacher&&tab==='weeks'&&lessons.length>0&&<div className="bulk-lesson-toolbar" role="group" aria-label="Bulk lesson actions"><strong>Select lessons</strong><span>{selectedLessons.length} selected · up to {bulkLessonLimit} at a time</span><button className="button small" type="button" onClick={()=>setSelectedLessonIds(new Set(displayLessons.slice(0,bulkLessonLimit).map(l=>l.id)))}>Select first {Math.min(displayLessons.length,bulkLessonLimit)}</button><button className="button small" type="button" disabled={!selectedLessons.length} onClick={()=>setSelectedLessonIds(new Set())}>Clear</button><button className="button small" type="button" disabled={!selectedLessons.length} onClick={()=>setBulkAction('copy')}>Copy selected</button><button className="button small" type="button" disabled={!selectedLessons.length} onClick={()=>setBulkAction('move')}>Transfer drafts</button><button className="button small lesson-delete-button" type="button" disabled={!selectedLessons.length} onClick={()=>setBulkAction('delete')}>Delete selected</button></div>}
   {teacher&&tab==='weeks'&&!tableView&&flatList&&lessons.length>0&&<div className="bulk-flat-lessons">{lessons.map(l=><label className="bulk-lesson-select" key={l.id}><input type="checkbox" checked={selectedLessonIds.has(l.id)} disabled={!selectedLessonIds.has(l.id)&&selectedLessons.length>=bulkLessonLimit} onChange={()=>toggleLessonSelection(l.id)}/>{l.title}</label>)}</div>}
   {tableView?<LessonsMaterialsTable onAddCards={lesson=>setFlashcardEdit({lesson})} onReload={()=>void refresh()} lessons={tableLessons} tasks={tasks} teacher={teacher} batchId={batchId} busy={busy} onMark={(items,complete)=>void mark(items,complete)} onWatch={setWatching} onCards={(lesson,deckId)=>setFlashcardPlay({lesson,deckId})} onEdit={lesson=>{setSectionAnchor(undefined);setLessonEdit(lesson);}} onQuiz={setWorkEdit} onTransfer={row=>setCopy({row,table:'lessons'})} selectedIds={selectedLessonIds} onSelect={toggleLessonSelection} selectionFull={selectedLessons.length>=bulkLessonLimit}/>:flatList?<section className="weekly-notice-panel">{sorted.map(taskRow)}</section>:<>
    {groups.map((group,groupIndex)=>{
     const groupTasks=lessonMaterialTasks(sorted,group.lessons);
     const relatedQuizzes=topicAssignments(data,group.lessons,batchId).filter(a=>a.kind==='form'&&(teacher||assignmentReleased(a,now)&&assignmentForStudent(a,data,studentId)));
     const status=topicPublicationStatus(data,group.lessons,batchId);
     if(!teacher&&!groupTasks.length&&!group.lessons.length)return null;
     return <div className="month-week-wrapper" key={group.key+expand}>{(group as any).month&&(groupIndex===0||(groups[groupIndex-1] as any).month!==(group as any).month)&&<h2 className="lesson-month-heading">{monthTitle((group as any).month)}</h2>}<details className={'weekly-section week-tone-'+(group.number-1)%6} key={group.key+expand} open={expand}><summary><span>{group.label} {group.number}: {group.title}</span>{teacher&&status!=='empty'&&<Badge tone={status==='published'?'green':status==='partial'?'amber':'neutral'}>{status==='published'?'Published':status==='partial'?'Partly published':'Draft'}</Badge>}</summary><div className="weekly-section-body">
      {teacher&&<div className="weekly-teacher-actions">{group.lessons.length>0&&<button className="button small" onClick={()=>setTopicCopy(group.lessons)}>Duplicate {group.label.toLowerCase()} with quizzes</button>}{status!=='published'&&group.lessons.length>0&&<button className="button small primary" onClick={()=>setTopicPublish(group.lessons)}>Publish topic & activities</button>}{group.lessons.map(l=><div className="lesson-management-actions" key={l.id}><label className="bulk-lesson-select"><input type="checkbox" aria-label={`Select lesson: ${l.title}`} checked={selectedLessonIds.has(l.id)} disabled={!selectedLessonIds.has(l.id)&&selectedLessons.length>=bulkLessonLimit} onChange={()=>toggleLessonSelection(l.id)}/>Select</label><button className="text-link" onClick={()=>{setSectionAnchor(undefined);setLessonEdit(l);}}>Edit {sectionLabel(l).toLowerCase()} / {l.title}{!l.published?' · Draft':''}</button><DeleteLessonButton lesson={l}/><button className="text-link" onClick={()=>setCopy({row:l,table:'lessons'})}>Transfer / copy</button><CopyQuizLink target={{kind:'lesson',id:l.id,courseId:id,batchId}} title={l.title} label="Copy lesson link"/></div>)}</div>}
      {(cultureModule||group.lessons.some(l=>l.subtopics?.length))&&<section className="culture-subtopics" aria-label={'Subtopics for '+group.title}><h3>Subtopics</h3><ul>{[...new Set<string>(group.lessons.flatMap(l=>l.subtopics||[]).length?group.lessons.flatMap(l=>l.subtopics||[]):cultureModule?cultureTopicGroups([]).find(t=>t.number===group.number)?.subtopics||[]:[])].map(topic=><li key={topic}>{topic}</li>)}</ul></section>}
      {teacher&&!group.lessons.length&&<p className="form-note">Load this topic’s saved materials to add recordings, notes and quizzes. <button className="text-link" onClick={()=>void refresh()}>Refresh topics</button></p>}
      {teacher&&group.lessons.map(l=><div className="weekly-resource" key={'add-cards-'+l.id}><BookOpen size={19}/><div><strong>{l.title}</strong><small>Attach another kanji or vocabulary set</small></div><button className="button small" onClick={()=>setFlashcardEdit({lesson:l})}>Add flashcard set</button></div>)}
      <button type="button" className="button small daily-week-plan-button" onClick={()=>setDayPlan({tasks:tasks.filter(task=>groupTasks.some(t=>t.id===task.id)||relatedQuizzes.some(q=>q.id===task.recordId)),title:group.label+' '+group.number+': '+group.title})}>{teacher?'Divide this week into days':'🌱 Plan this week at my pace'}</button>{groupTasks.map(taskRow)}
      {relatedQuizzes.length>0&&<section className="weekly-linked-quizzes" aria-label={`Related quizzes for ${group.label} ${group.number}`}><h3>Related quizzes</h3>{relatedQuizzes.map(quiz=><div className="weekly-linked-quiz" key={quiz.id}>{!teacher&&(()=>{const task=tasks.find(t=>t.kind==='assignment'&&t.recordId===quiz.id);return task?<input type="checkbox" aria-label={'Complete '+quiz.title} checked={!!taskDone(data,identity?.uid||'',studentId,task)} disabled={busy} onChange={event=>void mark([task],event.target.checked)}/>:null;})()}<ClipboardCheck size={18}/><div><strong>{quiz.title}</strong><small>{group.label} {group.number}: {group.title}{teacher?` · ${quiz.published?Number(quiz.releaseAt||0)>now?'Scheduled':'Published':'Draft'}`:''}</small></div>{teacher?<button className="button small" onClick={()=>setWorkEdit(quiz)}>{quiz.kind==='form'?'Edit quiz':'Edit homework'}</button>:<Link className="button small" to={'/student/assignments?assignment='+encodeURIComponent(quiz.id)}>{quiz.kind==='form'?'Open quiz':'Open homework'}</Link>}</div>)}</section>}
      {!teacher&&!groupTasks.length&&!relatedQuizzes.length&&<p className="form-note">This {group.label.toLowerCase()} is published. Materials will appear here when added.</p>}
      {teacher&&group.lessons.length>0&&<div className="weekly-teacher-actions"><button className="button small" onClick={()=>{setSectionAnchor({...group.lessons[0],weekNumber:group.number,weekTitle:group.title,sectionType:group.label.toLowerCase()});setLessonEdit(undefined);}}>Add recording or material here</button><button className="button small" onClick={()=>createWork(group.lessons[0].id,'assignment')}>Add homework</button><button className="button small" onClick={()=>createWork(group.lessons[0].id,'form')}>Create quiz</button><button className="button small" onClick={()=>{setSectionAnchor(undefined);setLessonEdit(group.lessons[0]);}}>Write / edit notes</button>{!groupTasks.length&&<ComingSoon label="Add recordings, questions or materials"/>}</div>}
      {!teacher&&groupTasks.length>0&&<label className="week-completion-check"><input type="checkbox" disabled={busy} checked={groupTasks.every(t=>taskDone(data,identity!.uid,studentId,t))} onChange={e=>void mark(groupTasks,e.target.checked)}/>Complete all tasks in {group.label} {group.number}</label>}
     </div></details></div>;
    })}
   </>}
   {!tableView&&!sorted.length&&!teacher&&<Empty title="No published activities yet"/>}
  </>}
  {dayPlan&&<DailyLearningPlan key={dayPlan.title} tasks={dayPlan.tasks} title={dayPlan.title} initialWeek={dayPlan.week} teacher={teacher} courseId={id} batchId={batchId} onClose={()=>setDayPlan(null)} onMark={(tasks,complete)=>void mark(tasks,complete)} onOpen={task=>{if(task.kind==='recording')setWatching(task.row);else if(task.kind==='flashcards')setFlashcardPlay({lesson:task.row,deckId:task.flashcardId});else if(task.url)window.open(task.url,'_blank','noopener,noreferrer');else {const next=new URLSearchParams(params);next.set('tab','tutes');setParams(next);}}}/> }
  {tab==='study'&&<>{!teacher&&<PersonalDayWork batchId={batchId} onPlan={week=>setDayPlan({tasks,title:delivery?.name||course.title,week})}/>}<button className="button primary" onClick={()=>setDayPlan({tasks,title:delivery?.name||course.title})}>{teacher?'Plan weekly lesson activities':'🌱 Plan my week'}</button>{(teacher||data.studyPlans.some(plan=>plan.kind!=='weekly-tasks'&&plan.batchId===batchId&&plan.published))&&<StudyPlanner teacher={teacher} batchId={batchId}/>}</>}
  {tab==='syllabus'&&<Syllabus onTransfer={row=>setCopy({row,table:'lessons'})} onTransferAll={setSyllabusTransfer} courseId={id} lessons={lessons} teacher={teacher} batchId={batchId} onCreate={()=>{setNewSectionType('topic');setSectionAnchor(undefined);setLessonEdit(undefined);}} onEdit={l=>{setSectionAnchor(undefined);setLessonEdit(l);}} onQuiz={setWorkEdit} onFlashcards={(lesson,deckId)=>setFlashcardPlay({lesson,deckId})}/>}
  {tab==='flashcards'&&<section className="weekly-notice-panel"><h2>Lesson flashcard sets</h2><p>Each set has its own title, practice session and completion tick.</p>{lessons.filter(l=>teacher||tasks.some(t=>t.kind==='flashcards'&&t.lessonId===l.id)).map(l=><section className="lesson-flashcard-sets" key={l.id}><div className="weekly-section-heading"><h3>{l.title}</h3>{teacher&&<button className="button small" onClick={()=>setFlashcardEdit({lesson:l})}>Add flashcard set</button>}</div>{tasks.filter(t=>t.kind==='flashcards'&&t.lessonId===l.id).map(taskRow)}</section>)}{!teacher&&!tasks.some(t=>t.kind==='flashcards')&&<p className="muted">No published flashcards yet.</p>}</section>}
  {tab==='announcements'&&<section className="weekly-notice-panel"><h2>Announcements</h2>{teacher&&<button className="button" onClick={()=>setAnnouncementEdit(undefined)}>Add announcement</button>}{announcements.map(a=><article className="module-announcement" key={a.id}><h3>{a.title}</h3><p className="preserve-lines">{a.body}</p>{teacher&&<button className="text-link" onClick={()=>setAnnouncementEdit(a)}>Edit</button>}</article>)}</section>}
  {tab==='schedule'&&<section className="weekly-notice-panel"><h2>Class schedule</h2>{teacher&&batchId&&<Link className="button" to={'/teacher/schedule?new=1&batch='+batchId}>Schedule class</Link>}<label className="check-line"><input type="checkbox" checked={showPast} onChange={e=>setShowPast(e.target.checked)}/>Show past classes</label>{sessions.map(s=><div className="weekly-resource" key={s.id}><CalendarDays size={20}/><div><strong>{s.title||data.lessons.find(l=>l.id===s.lessonId)?.title||delivery?.name}</strong><small>{readable(s.date)} · {s.time} · {s.duration} minutes · Sri Lanka time</small></div>{s.status==='cancelled'?<Badge>Cancelled</Badge>:<OutLink className="button" url={s.zoomUrl}>Join class</OutLink>}{teacher&&<Link to={'/teacher/schedule?edit='+s.id}>Edit</Link>}</div>)}</section>}
  {tab==='attendance'&&<section className="weekly-notice-panel"><h2>{teacher?'Class attendance':'My attendance'}</h2>{teacher&&delivery&&<ModuleAttendanceRegister module={delivery}/>} {(()=>{const rows=data.attendance.filter(a=>(teacher||a.studentId===studentId)&&(batchId?a.batchId===batchId:data.batches.some(b=>b.id===a.batchId&&b.courseId===id)));return <><p>{percent(rows)}% attended. Present and Late count as attended.</p><AttendanceHistoryTable key={batchId} students={teacher?data.students.filter(student=>rows.some(row=>row.studentId===student.id)):data.students.filter(student=>student.id===studentId)} records={rows}/></>;})()}</section>}
  {lessonEdit!==null&&<LessonEditor initialSyllabus={tab==='syllabus'} initialAddNote={addingNote} row={lessonEdit} sectionAnchor={sectionAnchor} initialCourseId={id} initialBatchId={batchId} initialSectionType={newSectionType} initialLessonMonth={/^\d{4}-\d{2}$/.test(chosenMonth)?chosenMonth:''} initialWeekNumber={sectionAnchor?.weekNumber||nextWeekNumber(data,id,batchId,monthly?(/^\d{4}-\d{2}$/.test(chosenMonth)?chosenMonth:today().slice(0,7)):undefined)} onClose={()=>{setLessonEdit(null);setAddingNote(false);setSectionAnchor(undefined);}}/>}
  {workEdit!==null&&<AssignmentEditor key={workEdit?.id||newLesson+newKind} row={workEdit} initialCourseId={id} initialBatchId={batchId} initialLessonId={newLesson} initialKind={newKind} onClose={()=>setWorkEdit(null)}/>}
  {flashcardEdit&&<FlashcardEditor key={flashcardEdit.deckId||'new-'+flashcardEdit.lesson.id} lesson={flashcardEdit.lesson} deckId={flashcardEdit.deckId} onClose={()=>setFlashcardEdit(null)}/>}
  {flashcardPlay&&<FlashcardPlayer key={flashcardPlay.deckId||flashcardPlay.lesson.id} lesson={flashcardPlay.lesson} deckId={flashcardPlay.deckId} onClose={()=>setFlashcardPlay(null)}/>}
  {watching&&<Modal title={watching.title} onClose={()=>setWatching(null)}><LessonMedia lesson={watching} preview={teacher} batchId={batchId}/></Modal>}
  {announcementEdit!==null&&<Editor table="announcements" row={announcementEdit||{id:uid('ANN-'),courseId:id,batchId,title:'',body:''}} isNew={!announcementEdit} onClose={()=>setAnnouncementEdit(null)}/>}
  {topicCopy&&<DuplicateTopic lessons={topicCopy} sourceBatchId={batchId} onClose={()=>setTopicCopy(null)}/>}
  {topicPublish&&<PublishTopic lessons={topicPublish} sourceBatchId={batchId} onClose={()=>setTopicPublish(null)}/>}
  {syllabusTransfer&&<TransferActivity row={syllabusTransfer[0]} syllabusRows={syllabusTransfer} table="lessons" sourceBatchId={batchId} onClose={()=>setSyllabusTransfer(null)}/>}
  {copy&&<TransferActivity {...copy} sourceBatchId={batchId} onClose={()=>setCopy(null)}/>}
  {transferModule&&delivery&&<TransferModule module={delivery} onClose={()=>setTransferModule(false)}/>}
  {bulkAction&&selectedLessons.length>0&&<BulkLessonDialog action={bulkAction} lessons={selectedLessons} sourceBatchId={batchId} onClose={()=>setBulkAction(null)} onFinished={()=>{setBulkAction(null);setSelectedLessonIds(new Set());}}/>}
 </>;
}
