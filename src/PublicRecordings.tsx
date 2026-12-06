import { useState } from 'react';
import { Youtube } from 'lucide-react';
import { useApp } from './store';
import { publicRecordings } from './public-course-browser';
import { youtubeId } from './domain';
import { Badge,OutLink,SearchBox } from './ui';
import { LessonNote } from './LessonNote';

export function PublicRecordings(){
 const {data}=useApp(),[search,setSearch]=useState(''),[level,setLevel]=useState('All');
 const recordings=publicRecordings(data),lessonLevel=(lesson:typeof recordings[number])=>lesson.level||data.courses.find(course=>course.id===lesson.courseId)?.category||'Japanese';
 const lessons=recordings.filter(lesson=>(level==='All'||lessonLevel(lesson)===level)&&`${lesson.title} ${lesson.module||''}`.toLowerCase().includes(search.toLowerCase()));
 return <section aria-label="Public recordings"><div className="recordings-intro"><h2>Watch & revisit.</h2><p>Published recordings you can watch without signing in. Open a free course for its full collection of notes, quizzes and practice.</p></div><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search public recordings"/><select aria-label="Recording level" value={level} onChange={event=>setLevel(event.target.value)}><option value="All">All levels</option>{[...new Set(recordings.map(lessonLevel))].map(value=><option key={value}>{value}</option>)}</select></div>{lessons.length?<div className="course-grid">{lessons.map(lesson=><article className="panel video-card" key={lesson.id}><iframe title={lesson.title} src={`https://www.youtube-nocookie.com/embed/${youtubeId(lesson.recordingUrl)}`} allowFullScreen loading="lazy"/><div className="pad"><div className="public-lesson-meta"><Badge tone="green">{lessonLevel(lesson)}{lesson.module?' · '+lesson.module:''}</Badge><small>{lesson.durationLabel}</small></div><h3>{lesson.title}</h3><LessonNote lesson={lesson}/><OutLink url={lesson.recordingUrl}>Watch on YouTube</OutLink></div></article>)}</div>:<div className="channel-callout"><Youtube size={38}/><h2>{recordings.length?'No matching recordings':'Find us on YouTube.'}</h2><p>{recordings.length?'Try another search or level.':'Watch our public Japanese recordings on the TD Nihongo HUB channel.'}</p><a className="button primary" href="https://www.youtube.com/@TDNihongoHUB" target="_blank" rel="noopener noreferrer">Visit TD Nihongo HUB</a></div>}</section>;
}
