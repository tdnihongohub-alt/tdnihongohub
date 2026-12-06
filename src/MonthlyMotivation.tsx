import { useEffect,useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAppearance } from './SeasonTheme';
import { useFestivity } from './festivity-context';
import { FestivalMotif } from './FestiveDecorations';
import { colomboMonth,monthNames,monthlyThemeFor } from './season-theme';
import './monthly-motivation.css';

export function MonthlyMotivation(){
 const appearance=useAppearance();const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),60*60*1000);return()=>clearInterval(timer);},[]);
 const theme=monthlyThemeFor(appearance,now),month=colomboMonth(now);
 const festivity=useFestivity();
 return <aside className={`monthly-motivation ${theme.season}`} data-month={month} aria-label={`${monthNames[month-1]} encouragement`}><div className="monthly-motivation-symbol" lang="ja" aria-hidden="true">{festivity!=='none'&&<FestivalMotif festival={festivity}/>}<small>{theme.jp}</small></div><div><span className="eyebrow"><Sparkles size={14}/>{monthNames[month-1].toUpperCase()} · A NEW START</span><h3>{theme.title}</h3><p>{theme.motivation}</p></div></aside>;
}
