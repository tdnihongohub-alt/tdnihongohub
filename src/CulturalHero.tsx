import { Link } from 'react-router-dom';
import { GraduationCap, Pencil, Languages, BookOpen, Users, Mic, Headphones } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { publicNavigation } from './public-navigation';
import { useHeroDesign } from './festivity-context';
import { heroArtwork } from './festival-designs';
const featureDetails:Record<string,{icon:LucideIcon;className:string;description:string}>={
 '/courses?access=Free':{icon:GraduationCap,className:'feature-live',description:'Lessons, notes & practice together'},
 '/writing':{icon:Pencil,className:'feature-quizzes',description:'Hiragana · Katakana · Kanji'},
 '/vocabulary':{icon:Languages,className:'feature-vocabulary',description:'Words, readings & Sinhala meanings'},
 '/interview':{icon:Mic,className:'feature-interview',description:'Listen, answer & speak'},
 '/irodori':{icon:Headphones,className:'feature-progress',description:'Lesson PDFs & listening audio'},
 '/learn':{icon:BookOpen,className:'feature-progress',description:'A little help along the way'},
 '/community':{icon:Users,className:'feature-homework',description:'Learn with the squad'},
};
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
   {publicNavigation.map(item=>{const feature=featureDetails[item.to]||{icon:BookOpen,className:'feature-progress',description:'Explore and practise'};const Icon=feature.icon;return <Link className={feature.className} key={item.to} to={item.to}><span className="hero-feature-icon"><Icon size={17}/></span><span><strong>{item.label}</strong><small>{feature.description}</small></span></Link>;})}
  </nav>
 </div>;
}
