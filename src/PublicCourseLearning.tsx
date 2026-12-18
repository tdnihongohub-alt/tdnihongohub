import { FestiveCorner } from './FestiveDecorations';
import { useEffect,useState } from 'react';
import { Link,useParams,useSearchParams } from 'react-router-dom';
import { BookOpen,LockKeyhole } from 'lucide-react';
import { useApp } from './store';
import { PublicLayout } from './Public';
import { PublicLessonTopics } from './PublicLessonTopics';
import { isPublicCourse,isPublicLearning,isPublicModule } from './public-learning-access';
import { assignmentReleased } from './assignment-scheduling';
import { lessonFlashcardSets } from './flashcards';
import { moduleColour } from './module-colour';
import { availableNotes } from './learning-tasks';
import { loginUrl } from './login-navigation';
import { readFreeLearningScope } from './public-learning-scope';
import './public-shared-learning.css';

export function PublicCourseLearning(){
 const {id=''}=useParams(),[params,setParams]=useSearchParams();const {data:base,loading,demo}=useApp();const [tab,setTab]=useState('lessons'),[scope,setScope]=useState<{lessons:typeof base.lessons;assignments:typeof base.assignments}>({lessons:[],assignments:[]});
 const [scopeLoading,setScopeLoading]=useState(false),[unavailable,setUnavailable]=useState(false),[retry,setRetry]=useState(0);
 const moduleId=params.get('module')||'';
 useEffect(()=>{let active=true;setScope({lessons:[],assignments:[]});setUnavailable(false);if(!demo){setScopeLoading(true);void readFreeLearningScope(base,id,moduleId).then(result=>{if(active){setScope(result);setUnavailable(result.unavailable);}}).finally(()=>{if(active)setScopeLoading(false);});}return()=>{active=false;};},[id,moduleId,demo,base.courses,base.batches,retry]);
 const data={...base,lessons:[...new Map([...base.lessons,...scope.lessons].map(row=>[row.id,row])).values()],assignments:[...new Map([...base.assignments,...scope.assignments].map(row=>[row.id,row])).values()]};
 const course=data.courses.find(c=>c.id===id),module=data.batches.find(b=>b.courseId===id&&b.id===params.get('module'));
 const modules=data.batches.filter(b=>b.courseId===id&&b.active===true&&!b.deleted);
 const freeCourse=isPublicCourse(course),free=freeCourse&&(!moduleId||!!module&&isPublicModule(data,module));
 const lessons=free?data.lessons.filter(l=>l.courseId===id&&l.published&&(!l.batchId||l.batchId===module?.id)&&isPublicLearning(data,l)):[];
 const activities=free?data.assignments.filter(a=>a.courseId===id&&assignmentReleased(a)&&isPublicLearning(data,a)&&(!a.batchId||module&&(a.batchId===module.id||a.batchIds?.includes(module.id)))):[];
 const quizzes=activities.filter(a=>a.kind==='form'),assignments=activities.filter(a=>a.kind!=='form');
 const tabs=[['lessons','Lessons & materials',lessons.length],['recordings','Recordings',lessons.filter(l=>l.recordingUrl).length],['notes','Notes & tutes',lessons.filter(l=>availableNotes(l)||l.resourceUrl||l.tutes?.length).length],['quizzes','Quizzes',quizzes.length],['assignments','Assignments & homework',assignments.length],['flashcards','Flashcards',lessons.reduce((n,l)=>n+lessonFlashcardSets(data,l).length,0)]].filter(([, ,count])=>Number(count)>0);
 const selected=tabs.some(([value])=>value===tab)?tab:String(tabs[0]?.[0]||'lessons');
 const rows=selected==='recordings'?lessons.filter(l=>l.recordingUrl):selected==='notes'?lessons.filter(l=>availableNotes(l)||l.resourceUrl||l.tutes?.length):lessons;
 const workspace=`/student/course/${encodeURIComponent(id)}${module?'?batch='+encodeURIComponent(module.id):''}`;
 return <PublicLayout><main className="container section shared-learning-page"><Link className="text-link" to="/courses">← All courses</Link><header className="shared-learning-header"><FestiveCorner/><span className="eyebrow">TD NIHONGO HUB · {free?'FREE LEARNING':'PAID LEARNING'}</span><h1>{module?.name||course?.title||'Learning space'}</h1><p>{free?'Open any published free lesson. No sign-in or enrolment needed. Open it online once to keep a copy for offline practice.':'Paid materials require sign-in and active approval from your teacher.'}</p></header>
 {!course?<p className="notice-bar">{loading?'Loading courses…':'This course is not available.'}</p>:moduleId&&!module?<p className="notice-bar">This module is not available.</p>:!free?<section className="shared-learning-card pad"><LockKeyhole/><h2>Teacher approval required</h2><p>Paid lessons, notes, recordings, quizzes and flashcards stay locked until your teacher assigns you.</p><Link className="button primary" to={loginUrl(workspace)}>Sign in for paid learning</Link></section>:<>
 <div className="shared-brand-links"><label className="form-field">Module<select value={module?.id||''} onChange={e=>{setParams(e.target.value?{module:e.target.value}:{});setTab('lessons');}}><option value="">Shared course materials</option>{modules.map(m=><option key={m.id} value={m.id}>{isPublicModule(data,m)?'':'🔒 Paid · '}{m.name}</option>)}</select></label></div>
 {!module&&modules.length>0&&<div className="teaching-module-grid">{modules.map(m=><Link className="teaching-module-card" key={m.id} data-module-colour={moduleColour(m)} to={'?module='+encodeURIComponent(m.id)}><div className="module-cover"><span>{isPublicModule(data,m)?'FREE · OPEN ANYTIME':'PAID · TEACHER APPROVAL'}</span><h2>{!isPublicModule(data,m)&&<LockKeyhole size={20}/>} {m.name}</h2></div><div className="module-card-body"><strong>{isPublicModule(data,m)?'Explore module':'View paid option'}</strong></div></Link>)}</div>}
 {tabs.length>0&&<nav className="weekly-tabs" aria-label="Published learning sections">{tabs.map(([value,label])=><button type="button" key={String(value)} className={selected===value?'active':''} onClick={()=>setTab(String(value))}>{label}</button>)}</nav>}
 {unavailable&&<p className="notice-bar" role="status">The live library is temporarily unavailable. Any available published copies are shown below. <button type="button" className="button small" onClick={()=>setRetry(n=>n+1)}>Try again</button></p>}<div className={selected==='lessons'?'public-topic-library':'shared-learning-card pad public-resource-list'}>{selected==='lessons'?<PublicLessonTopics lessons={lessons} quizzes={quizzes} homework={assignments}/>:selected==='quizzes'||selected==='assignments'?(selected==='quizzes'?quizzes:assignments).map(a=><article className="list-row" key={a.id}><BookOpen size={18}/><div><strong>{a.title}</strong><small>{a.formQuestions?.length||a.questionCount||0} questions · {a.timeLimitMinutes?`${a.timeLimitMinutes} minutes`:'Untimed'}</small></div><Link className="button small" to={'/share/quiz/'+encodeURIComponent(a.id)}>Open</Link></article>):selected==='flashcards'?lessons.flatMap(l=>lessonFlashcardSets(data,l).map(deck=><article className="list-row" key={deck.id}><strong>{deck.title}</strong><Link className="button small" to={'/share/flashcards/'+encodeURIComponent(deck.id)}>Practise cards</Link></article>)):rows.map(l=><article className="list-row" key={l.id}><BookOpen size={18}/><div><strong>{l.title}</strong><small>{l.weekTitle||l.module}</small></div><Link className="button small" to={'/share/lesson/'+encodeURIComponent(l.id)}>Open</Link></article>)}{!tabs.length&&<p>{loading||scopeLoading?'Loading published materials…':unavailable?'The live library is temporarily unavailable. Your published materials have not been removed.':!module&&modules.length?'Choose a module above to see its lessons and quizzes.':'No published materials in this module yet.'}</p>}</div>
 </> }</main></PublicLayout>;
}
