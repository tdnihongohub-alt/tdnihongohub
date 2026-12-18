import { lessonActivityIds } from './lesson-activities';
import { isPublicLearning } from './public-learning-access';
import { readFreeLearningScope } from './public-learning-scope';
import { readPublicLearningRecord } from './public-learning-reader';
import { LearningSoundToggle } from './LearningReward';
import { NoteContent } from './ProtectedNotes';
import { InlineImages } from './InlineImages';
import { useEffect,useState } from 'react';
import { Link,useParams } from 'react-router-dom';
import { doc,getDoc } from '@firebase/firestore/lite';
import { BookOpen,Clock3,ExternalLink,Play,RotateCcw } from 'lucide-react';
import type { Row } from './domain';
import { safeLink,youtubeId } from './domain';
import { publicDb,storageBucket } from './firebase';
import { storageFilePath } from './document-files';
import { brandDefaults } from './brand';
import { useApp } from './store';
import { PublicLayout } from './Public';
import { InteractiveForm } from './InteractiveForm';
import { AutoQuizResult } from './AutoQuizResult';
import { assignmentClosed,assignmentDeadline,assignmentReleased,scheduleLabel,usesQuestionResponses } from './assignment-scheduling';
import type { FormQuestion } from './assignment-scheduling';
import { publicLessonReady,publicQuizReady,studentAssignmentPath,studentLessonPath } from './public-share';
import { assignmentForStudent } from './assignment-audience';
import { canOpenModule } from './course-enrollment';
import { loginUrl } from './login-navigation';
import { loadSharedCopy } from './shared-offline';
import { SharedLearningTools,SharedOfflineStatus } from './SharedLearningTools';
import './public-shared-learning.css';

type Kind='lesson'|'quiz';
type Answers=Record<string,string|string[]>;

function PublicFileLink({url,children}:{url?:string;children:string}){
 const link=safeLink(url||'');if(!link)return null;
 if(storageFilePath(link,storageBucket))return <span className="form-note">{children}: ask your teacher for a public file link.</span>;
 return <a className="button" href={link} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={15}/></a>;
}

function PublicQuiz({quiz}:{quiz:Row}){
 const [answers,setAnswers]=useState<Answers>({}),[startedAt,setStartedAt]=useState(0),[now,setNow]=useState(Date.now()),[submitted,setSubmitted]=useState(false),[timedOut,setTimedOut]=useState(false);
 const minutes=Number(quiz.timeLimitMinutes)||0,deadline=assignmentDeadline(quiz),closed=assignmentClosed(quiz,now);
 const remaining=startedAt&&minutes?Math.max(0,Math.ceil((startedAt+minutes*60000-now)/1000)):minutes*60;
 useEffect(()=>{if(!startedAt||submitted||!minutes)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[startedAt,submitted,minutes]);
 useEffect(()=>{if(startedAt&&minutes&&remaining===0&&!submitted){setTimedOut(true);setSubmitted(true);}},[startedAt,minutes,remaining,submitted]);
 const questions=(quiz.formQuestions||[]) as FormQuestion[];
 function restart(){setAnswers({});setStartedAt(0);setSubmitted(false);setTimedOut(false);setNow(Date.now());}
 return <div className="shared-quiz-body">{(!startedAt||submitted)&&<LearningSoundToggle/>}<div className="shared-content-meta"><span>{questions.length} questions</span>{minutes>0&&<span><Clock3 size={15}/>{minutes} minute limit</span>}{deadline>0&&<span>Deadline: {scheduleLabel(deadline)}</span>}</div>
  {quiz.instructions&&<p className="preserve-lines">{quiz.instructions}</p>}{(quiz.passage||quiz.passageImages?.length>0)&&<aside className="shared-passage"><h2>Reading passage</h2><p className="preserve-lines">{quiz.passage}</p><InlineImages images={quiz.passageImages}/></aside>}
  <PublicFileLink url={quiz.worksheetUrl}>Open worksheet</PublicFileLink>
  {!startedAt&&!submitted?<div className="shared-start"><p>Anyone with this link can practise. Your answers stay on this device; a teacher can review work submitted from an enrolled account.</p><button className="button primary" onClick={()=>{setNow(Date.now());setStartedAt(Date.now());}}>Start practice <Play size={16}/></button></div>:<>
   {minutes>0&&!submitted&&<div className="shared-timer" role="timer">Time left: {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</div>}
   {!submitted?<InteractiveForm key={startedAt} questions={questions} answers={answers} onChange={setAnswers} onSubmit={()=>setSubmitted(true)} busy={false} autoGrade={!!quiz.autoGrade}/>:<div className="shared-result">{quiz.autoGrade?<AutoQuizResult celebrate assignment={quiz} submission={{id:'public-preview',status:'submitted',formAnswers:answers,timedOut}}/>:<p className="notice-bar">Your practice answers are complete. This activity needs teacher review for a mark; sign in to submit it to your class.</p>}<button className="button" onClick={restart}><RotateCcw size={15}/> Try again</button></div>}
  </>}
  {closed&&<p className="form-note">The class submission deadline has passed. This shared practice preview remains available.</p>}
 </div>;
}

function PublicWrittenActivity({activity}:{activity:Row}){return <div className="shared-quiz-body"><p className="preserve-lines">{activity.instructions}</p>{(activity.passage||activity.passageImages?.length>0)&&<aside className="shared-passage"><h2>Reading passage</h2><p className="preserve-lines">{activity.passage}</p><InlineImages images={activity.passageImages}/></aside>}<PublicFileLink url={activity.worksheetUrl}>Open worksheet</PublicFileLink><p className="form-note">Read and practise at your own pace.</p></div>;}

function PublicLesson({lesson,note}:{lesson:Row;note:Row|null}){
 const video=youtubeId(lesson.recordingUrl||''),{data,demo}=useApp(),[quizzes,setQuizzes]=useState<Row[]>([]);
 const [related,setRelated]=useState<Row[]>([]);
 useEffect(()=>{let active=true;setRelated([]);if(!demo)void readFreeLearningScope(data,lesson.courseId,lesson.batchId||'',true).then(result=>{if(active)setRelated(result.assignments);});return()=>{active=false;};},[lesson.id,demo,data.courses,data.batches]);
 const activityIds=lessonActivityIds(lesson),activityKey=activityIds.join('|');
 useEffect(()=>{let active=true;setQuizzes([]);
  void Promise.all(activityIds.map(async id=>{try{
   const row=demo?data.assignments.find(a=>a.id===id):(await loadSharedCopy('quiz',id,()=>readPublicLearningRecord('quiz',id))).copy?.record;
   return publicQuizReady(row)&&row?.courseId===lesson.courseId?row:null;
  }catch{return null;}})).then(rows=>{if(active)setQuizzes(rows.filter((r):r is Row=>!!r));});
  return()=>{active=false;};
 },[lesson.id,activityKey,demo]);
 const linked=[...new Map([...[...data.assignments,...related].filter(a=>a.courseId===lesson.courseId&&assignmentReleased(a)&&isPublicLearning(data,a)&&(a.lessonId===lesson.id||activityIds.includes(a.id))),...quizzes].map(a=>[a.id,a])).values()];
 return <div className="shared-lesson-body">{video&&<div className="shared-video"><iframe title={lesson.recordingTitle||lesson.title} src={`https://www.youtube-nocookie.com/embed/${video}`} loading="lazy" allowFullScreen/></div>}{lesson.recordingDescription&&<p className="preserve-lines">{lesson.recordingDescription}</p>}
  {lesson.notes&&<section><h2>Lesson notes</h2><NoteContent note={{id:lesson.id,body:lesson.notes}}/></section>}
  {note?.body&&<section><h2>Teacher notes</h2><NoteContent note={note}/></section>}
  <div className="shared-resource-links"><PublicFileLink url={lesson.resourceUrl}>Open lesson material</PublicFileLink>{(lesson.tutes||[]).map((file:{id?:string;title?:string;url?:string},index:number)=><PublicFileLink key={file.id||index} url={file.url}>{file.title||'Open material'}</PublicFileLink>)}{linked.map(work=><Link key={work.id} className="button primary" to={`/share/quiz/${encodeURIComponent(work.id)}`}>{work.title}</Link>)}</div>
 </div>;
}

export function PublicSharedLearning({kind}:{kind:Kind}){
 const {id=''}=useParams(),{data,demo,identity,studentId}=useApp();
 const [record,setRecord]=useState<Row|null>(null),[note,setNote]=useState<Row|null>(null),[loading,setLoading]=useState(true),[cached,setCached]=useState(false);
 const brand={...brandDefaults,...data.settings.find(s=>s.id==='brand')};
 useEffect(()=>{let active=true;setLoading(true);setRecord(null);setNote(null);setCached(false);
  async function load(){try{
   const source=kind==='lesson'?'lessons':'assignments';let row:Row|null=null;
   if(demo){const found=data[source].find(item=>item.id===id);row=found&&isPublicLearning(data,found)?{...found,publicFree:true}:null;}
   else {
    const loaded=await loadSharedCopy(kind,id,async()=>readPublicLearningRecord(kind,id),async()=>{if(!publicDb)return null;const result=await getDoc(doc(publicDb,'lessonNotes',id));return result.exists()?{...result.data(),id:result.id}:null;});
    row=loaded.copy?.record||null;if(active){setCached(loaded.cached);setNote(loaded.copy?.note||null);}
   }
   if(!active)return;
   if(kind==='lesson'?!publicLessonReady(row):!publicQuizReady(row)){setRecord(null);return;}
   setRecord(row);
  }catch{if(active)setRecord(null);}finally{if(active)setLoading(false);}}
  void load();
  const reconnect=()=>{void load();};window.addEventListener('online',reconnect);
  return()=>{active=false;window.removeEventListener('online',reconnect);};
 },[id,kind,demo]);
 const whatsapp=safeLink(brand.whatsappChannel||'')||brandDefaults.whatsappChannel;
 const workspaceAccess=!!record&&!!identity&&!identity.teacher&&!!studentId&&(kind==='quiz'?assignmentForStudent(record,data,studentId):record.batchId?!!data.batches.find(b=>b.id===record.batchId&&canOpenModule(data,studentId,b)):data.courseAccess.some(a=>a.studentId===studentId&&a.courseId===record.courseId&&a.active));
 return <PublicLayout><main className="container section shared-learning-page"><div className="shared-learning-header"><span className="eyebrow">TD NIHONGO HUB · SHARED LEARNING</span><h1>{loading?'Opening your learning link…':record?record.title:'This material couldn’t be loaded'}</h1><p>{record?kind==='quiz'?'Learn and check your understanding, wherever you are.':record.module||'Japanese learning, one lesson at a time.':'This material may be private, unpublished or temporarily unavailable. Paid content requires sign-in and teacher approval.'}</p><div className="shared-brand-links"><Link className="button" to="/">TD Nihongo HUB website</Link><a className="button" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp channel <ExternalLink size={15}/></a>{workspaceAccess&&<Link className="button" to={kind==='lesson'?studentLessonPath(record):studentAssignmentPath(record.id)}>Open in my workspace</Link>}</div></div>
  {!loading&&!demo&&<SharedOfflineStatus cached={cached} available={!!record}/>}
  {record&&<article className="shared-learning-card"><div className="shared-learning-card-head"><BookOpen size={22}/><span>{kind==='quiz'?'Shared quiz · no enrolment needed':'Shared lesson · no enrolment needed'}</span></div>{kind==='quiz'?(usesQuestionResponses(record)?<PublicQuiz key={record.id} quiz={record}/>:<PublicWrittenActivity activity={record}/>):<PublicLesson lesson={record} note={note}/>}</article>}
  {!record&&!loading&&<div className="shared-fallback"><Link className="button primary" to="/courses?access=Free">Explore free courses</Link>{kind==='quiz'&&<Link className="button" to={loginUrl(studentAssignmentPath(id))}>Sign in for a class assignment</Link>}<a href={brand.youtube||brandDefaults.youtube} target="_blank" rel="noopener noreferrer">Visit our YouTube channel ↗</a></div>}
 </main><SharedLearningTools/></PublicLayout>;
}
