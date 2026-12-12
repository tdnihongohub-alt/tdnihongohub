import { Link } from 'react-router-dom';
import { GraduationCap, Pencil, Languages, BookOpen, Users, Mic } from 'lucide-react';
import { publicNavigation } from './public-navigation';
import { useHeroDesign } from './festivity-context';
import { heroArtwork } from './festival-designs';
export function CulturalHero(){
 const design=useHeroDesign(),art=heroArtwork(design);
 return <div className="culture-hero guided-culture-hero">
  <div className="culture-heading"><span>YOUR JAPANESE LEARNING JOURNEY</span><span lang="ja">日本語教室</span></div>
  <div className="culture-image-frame" data-hero-design={design}>
   <img className="culture-image" src={art.src} alt={art.alt} width="1448" height="1086" fetchPriority="high"/>
   <div className="culture-vignette"/>
   <div className="culture-side-caption" aria-hidden="true">学ぶ、そして出会う。</div>

  </div>
  <nav className="hero-feature-cards" aria-label="Explore TD Nihongo HUB">
   <span className="hero-feature-label">CHOOSE YOUR NEXT STEP</span>
   {publicNavigation.map((item,index)=>{const Icon=[GraduationCap,Pencil,Languages,Mic,BookOpen,Users][index];return <Link className={['feature-live','feature-quizzes','feature-vocabulary','feature-interview','feature-progress','feature-homework'][index]} key={item.to} to={item.to}><span className="hero-feature-icon"><Icon size={17}/></span><span><strong>{item.label}</strong><small>{['Lessons, notes & practice together','Hiragana · Katakana · Kanji','Words, readings & Sinhala meanings','Listen, answer & speak','A little help along the way','Learn with the squad'][index]}</small></span></Link>;})}
  </nav>
 </div>;
}
