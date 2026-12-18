import { lessonActivityIds } from './lesson-activities';
import { Link } from 'react-router-dom';
import { BookOpen,ChevronRight,ClipboardCheck } from 'lucide-react';
import type { Row } from './domain';
import { weekGroups } from './weekly-learning';

export function PublicLessonTopics({lessons,quizzes,homework=[]}:{lessons:Row[];quizzes:Row[];homework?:Row[]}){
 return <div className="public-lesson-topics">{weekGroups(lessons).map((group,index)=>{
  const related=quizzes.filter(quiz=>group.lessons.some(lesson=>lesson.id===quiz.lessonId||lessonActivityIds(lesson).includes(quiz.id)));
  const relatedHomework=homework.filter(work=>group.lessons.some(lesson=>lesson.id===work.lessonId||lessonActivityIds(lesson).includes(work.id)));
 const numbered=group.lessons.some(lesson=>Number(lesson.weekNumber)>0);
  return <details className="public-lesson-topic" data-topic-tone={index%6} key={group.key}><summary><ChevronRight className="public-topic-chevron" size={20}/><h2>{numbered?`${group.label} ${group.number}: `:''}{group.title}</h2><span>{group.lessons.length} {group.lessons.length===1?'lesson':'lessons'}{related.length?` · ${related.length} ${related.length===1?'quiz':'quizzes'}`:''}</span></summary><div className="public-topic-content">{group.lessons.map(lesson=><article className="public-topic-resource" key={lesson.id}><BookOpen size={20}/><div><strong>{lesson.title}</strong><small>{[lesson.recordingUrl?'Recording':'',lesson.notes||lesson.hasManagedNotes?'Notes':'',lesson.resourceUrl||lesson.tutes?.length?'Materials':'',lesson.hasFlashcards||lesson.flashcards?.length?'Flashcards':''].filter(Boolean).join(' · ')||'Lesson & materials'}</small></div><Link className="button small" to={'/share/lesson/'+encodeURIComponent(lesson.id)}>Open lesson</Link></article>)}{relatedHomework.map(work=><article className="public-topic-resource" key={work.id}><ClipboardCheck size={20}/><div><strong>{work.title}</strong><small>Homework{work.dueDate?' · Due '+work.dueDate:''}</small></div><Link className="button small" to={'/share/quiz/'+encodeURIComponent(work.id)}>Open homework</Link></article>)}{related.length>0&&<div className="public-topic-quizzes"><h3>Related quizzes</h3>{related.map(quiz=><article className="public-topic-resource" key={quiz.id}><ClipboardCheck size={20}/><div><strong>{quiz.title}</strong><small>{quiz.formQuestions?.length||quiz.questionCount||0} questions{quiz.timeLimitMinutes?` · ${quiz.timeLimitMinutes} minutes`:''}</small></div><Link className="button small" to={'/share/quiz/'+encodeURIComponent(quiz.id)}>Open quiz</Link></article>)}</div>}</div></details>;
 })}</div>;
}
