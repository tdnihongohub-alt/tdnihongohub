import { useEffect,useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAppearance } from './SeasonTheme';
import { colomboMonth,monthNames,monthlyThemeFor } from './season-theme';
import './monthly-motivation.css';

export function MonthlyMotivation(){
 const appearance=useAppearance();const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),60*60*1000);return()=>clearInterval(timer);},[]);
 const theme=monthlyThemeFor(appearance,now),month=colomboMonth(now);
 const motif=({1:'🎍',5:'🌸',7:'🎋',12:'🎄'} as Record<number,string>)[month]||'✦';
 return <aside className={`monthly-motivation ${theme.season}`} data-month={month} aria-label={`${monthNames[month-1]} encouragement`}><div className="monthly-motivation-symbol" lang="ja" aria-hidden="true"><span>{motif}</span>{theme.jp}</div><div><span className="eyebrow"><Sparkles size={14}/>{monthNames[month-1].toUpperCase()} · A NEW START</span><h3>{theme.title}</h3><p>{theme.motivation}</p></div></aside>;
}
