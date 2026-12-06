import { FestiveCorner } from './FestiveDecorations';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowUpRight, Flower2, Mountain, Sparkles, GraduationCap, Play, Pencil, BookOpen, Users } from 'lucide-react';
import { publicNavigation } from './public-navigation';

const details=[
 {id:'sakura',name:'Sakura',jp:'桜',icon:Flower2,description:'Cherry blossoms mark the arrival of spring — a beautiful symbol of a fresh beginning.'},
 {id:'torii',name:'Torii',jp:'鳥居',icon:ArrowUpRight,description:'A torii is a traditional gateway that marks the entrance to a Shinto shrine.'},
 {id:'fuji',name:'Mount Fuji',jp:'富士山',icon:Mountain,description:'Mount Fuji is Japan’s highest mountain and a familiar subject in Japanese art.'},
];
export function CulturalHero(){
 const [selected,setSelected]=useState('sakura');
 const active=details.find(d=>d.id===selected)!;
 return <div className="culture-hero guided-culture-hero">
  <div className="culture-heading"><span>YOUR JAPANESE LEARNING JOURNEY</span><span lang="ja">日本語教室</span></div>
  <div className="culture-image-frame"><FestiveCorner/>
   <img className="culture-image" src="/images/japanese-culture-pointing-v2.webp" alt="Illustrated woman in an ivory floral kimono holding a study book and pointing toward learning links, with cherry blossoms and Mount Fuji behind her." width="1448" height="1086" fetchPriority="high"/>
   <div className="culture-vignette"/>
   <div className="culture-side-caption" aria-hidden="true">学ぶ、そして出会う。</div>

  </div>
  <nav className="hero-feature-cards" aria-label="Explore TD Nihongo HUB">
   <span className="hero-feature-label">CHOOSE YOUR NEXT STEP</span>
   {publicNavigation.map((item,index)=>{const Icon=[GraduationCap,Play,Pencil,BookOpen,Users][index];return <Link className={['feature-live','feature-recordings','feature-quizzes','feature-progress','feature-homework'][index]} key={item.to} to={item.to}><span className="hero-feature-icon"><Icon size={17}/></span><span><strong>{item.label}</strong><small>{['Free learning & paid options','Watch, learn & practise','Hiragana · Katakana · Kanji','A little help along the way','Learn with the squad'][index]}</small></span></Link>;})}
  </nav>
  <div className="culture-discovery"><div className="discovery-title"><Sparkles size={13}/><span>A LANGUAGE. A CULTURE. A NEW PERSPECTIVE.</span></div><div className="culture-tabs" role="group" aria-label="Discover Japanese culture">{details.map(d=><button key={d.id} className={d.id===selected?'active':''} aria-pressed={d.id===selected} aria-controls="culture-description" onClick={()=>setSelected(d.id)}><d.icon size={13}/><span>{d.name}</span><small>{d.jp}</small></button>)}</div><p id="culture-description" aria-live="polite">{active.description}</p></div>
 </div>;
}
