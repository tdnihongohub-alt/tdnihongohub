import { Link } from 'react-router-dom';
import { BookOpen, Headphones, Languages, Mic } from 'lucide-react';
import { PageHead, Panel } from './ui';

const sections = [
 {to:'/teacher/textbooks',title:'Grade 12 & 13 textbooks',description:'Review extracted model texts, Kaiwa with Japanese speakers, vocabulary, culture and comprehension drafts.',icon:BookOpen},
 {to:'/interview',title:'Interview questions',description:'Add, edit or remove job and student visa questions, sample answers and speaking prompts.',icon:Mic},
 {to:'/writing?set=al&lesson=1',title:'Kanji writing practice',description:'Choose A/L or N5 through N1 and manage the Kanji in each lesson or set.',icon:Languages},
 {to:'/vocabulary',title:'Vocabulary lessons',description:'Manage lesson words and Sinhala meanings alongside practice cards.',icon:BookOpen},
 {to:'/irodori',title:'Irodori lessons',description:'Edit lesson PDFs and listening tracks for Starter through Pre-Intermediate.',icon:Headphones},
];
export function TeacherPracticeLibrary(){return <><PageHead title="Practice library" description="Open a practice page to manage what your students can read, hear and practise."/><Panel><div className="practice-library-links">{sections.map(({to,title,description,icon:Icon})=><Link to={to} key={to}><Icon size={24}/><strong>{title}</strong><span>{description}</span><b>Open editor →</b></Link>)}</div></Panel></>;}
