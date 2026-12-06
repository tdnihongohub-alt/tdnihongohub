import { useEffect,useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAppearance } from './SeasonTheme';
import { useFestivity } from './festivity-context';
import { FestivalMotif } from './FestiveDecorations';
import { appearanceSeason,colomboMonth,monthNames,monthlyThemeFor,monthlyThemes } from './season-theme';
import { selectedFestival } from './festivity';
import { festivalDesigns } from './festival-designs';
import './monthly-motivation.css';

export function MonthlyMotivation(){
 const appearance=useAppearance();const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),60000);return()=>clearInterval(timer);},[]);
 const manual=appearance?.mode==='manual',chosen=festivalDesigns.find(item=>item.id===selectedFestival(appearance,now));
 const theme=manual&&chosen?{...monthlyThemes[chosen.month],season:appearanceSeason(appearance,now)}:monthlyThemeFor(appearance,now),month=colomboMonth(now);
 const festivity=useFestivity();
 if(manual&&!chosen)return null;
 return <aside className={`monthly-motivation ${theme.season}`} data-month={manual&&chosen?chosen.month:month} aria-label={`${manual?theme.title:monthNames[month-1]} encouragement`}><div className="monthly-motivation-symbol" lang="ja" aria-hidden="true">{festivity!=='none'&&<FestivalMotif festival={festivity}/>}<small>{theme.jp}</small></div><div><span className="eyebrow"><Sparkles size={14}/>{manual?'CHOSEN DESIGN':monthNames[month-1].toUpperCase()} · A NEW START</span><h3>{theme.title}</h3><p>{theme.motivation}</p></div></aside>;
}
