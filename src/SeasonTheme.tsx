import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from './store';
import { configured } from './firebase';
import { subscribeAppearance } from './repository';
import { appearanceRecord, appearanceSeason, colomboMonth, monthNames, monthlyAppearanceRecord, monthlyThemes, seasons } from './season-theme';
import type { MonthlyTheme, Season } from './season-theme';
import type { Row } from './domain';
import { Panel } from './ui';
import { defaultFestivities,festivalOptions,festivityFor } from './festivity';
import { FestivityContext } from './festivity-context';
import { FestivalMotif,SiteFestiveDecorations } from './FestiveDecorations';

const SeasonContext=createContext<Season>('general');
const AppearanceContext=createContext<Row|null|undefined>(undefined);
export const useAppearance=()=>useContext(AppearanceContext);
export const useSeason=()=>useContext(SeasonContext);
export function SeasonTheme({children}:{children:ReactNode}){
 const {data,demo}=useApp();const [live,setLive]=useState<Row|null|undefined>();const [clock,setClock]=useState(()=>new Date());
 useEffect(()=>{setLive(undefined);if(demo||!configured)return;return subscribeAppearance(setLive,()=>setLive(undefined));},[demo]);
 useEffect(()=>{const timer=setInterval(()=>setClock(new Date()),60*60*1000);return()=>clearInterval(timer);},[]);
 const row=demo||live===undefined?data.settings.find(s=>s.id==='appearance'):live;
 const season=appearanceSeason(row,clock);
 const festivity=festivityFor(row,clock);
 useEffect(()=>{document.documentElement.dataset.season=season;return()=>{delete document.documentElement.dataset.season;};},[season]);
 useEffect(()=>{document.documentElement.dataset.festivity=festivity;return()=>{delete document.documentElement.dataset.festivity;};},[festivity]);
 return <SeasonContext.Provider value={season}><AppearanceContext.Provider value={row}><FestivityContext.Provider value={festivity}>{children}<SiteFestiveDecorations/></FestivityContext.Provider></AppearanceContext.Provider></SeasonContext.Provider>;
}
export function SeasonThemeEditor(){
 const {data,identity,save,notify}=useApp();const row=data.settings.find(s=>s.id==='appearance');
 const current=appearanceSeason(row);const [chosen,setChosen]=useState<Season>(current),[mode,setMode]=useState<'manual'|'monthly'>(row?.mode==='monthly'?'monthly':'manual');
 const [month,setMonth]=useState(colomboMonth());
 const [decorationsEnabled,setDecorationsEnabled]=useState(row?.decorationsEnabled!==false);
 const [drafts,setDrafts]=useState<Record<number,MonthlyTheme>>(()=>Object.fromEntries(Array.from({length:12},(_,i)=>{const n=i+1;return [n,{...monthlyThemes[n],decoration:defaultFestivities[n],...row?.monthlyThemes?.[String(n)]}];})));
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setChosen(current);setMode(row?.mode==='monthly'?'monthly':'manual');setDecorationsEnabled(row?.decorationsEnabled!==false);setDrafts(Object.fromEntries(Array.from({length:12},(_,i)=>{const n=i+1;return [n,{...monthlyThemes[n],decoration:defaultFestivities[n],...row?.monthlyThemes?.[String(n)]}];})));},[row?.updatedAt]);
 if(!identity?.teacher)return null;
 const selected=seasons.find(s=>s.id===chosen)!;
 const monthly=drafts[month]||monthlyThemes[month];
 const update=(field:keyof MonthlyTheme,value:string)=>setDrafts(old=>({...old,[month]:{...old[month],[field]:value}}));
 return <Panel className="section-gap season-editor" title="Website themes" description="Choose a fixed season or change the theme automatically each month. General keeps your original pink-and-white design.">
  <form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{await save('settings',mode==='monthly'?{...monthlyAppearanceRecord(drafts,row),decorationsEnabled}:appearanceRecord(chosen,row));notify(mode==='monthly'?'Monthly themes saved. The current month is live.':`${selected.name} theme saved.`);}catch(err){setError((err as Error).message);}finally{setBusy(false);}}}>
   <div className="theme-mode"><label><input type="radio" name="themeMode" checked={mode==='manual'} onChange={()=>setMode('manual')}/> Fixed season</label><label><input type="radio" name="themeMode" checked={mode==='monthly'} onChange={()=>setMode('monthly')}/> Change each month</label></div>
   {mode==='manual'?<><fieldset className="season-options" disabled={busy}><legend>Website theme</legend>{seasons.map(s=><label key={s.id} className={`season-option ${s.id}`}><input type="radio" name="season" value={s.id} checked={chosen===s.id} onChange={()=>setChosen(s.id)}/><span className="season-swatch" aria-hidden="true"><i/>{s.jp}</span><strong>{s.name}</strong><small>{s.description}</small>{current===s.id&&row?.mode!=='monthly'&&<span className="season-current">Active theme</span>}</label>)}</fieldset><div className={`season-preview ${chosen}`}><span lang="ja">{selected.jp}</span><div><strong>{selected.name} · TD Nihongo HUB</strong><p>{selected.description}</p><small>{chosen==='general'?'Restore the original design at any time.':'Includes matching page accents and seasonal movement in the homepage hero.'}</small></div></div></>:<div className="monthly-theme-editor"><div className="monthly-theme-months" role="group" aria-label="Edit month">{monthNames.map((name,i)=><button type="button" key={name} className={month===i+1?'active':''} onClick={()=>setMonth(i+1)}>{name.slice(0,3)}{colomboMonth()===i+1?' · Now':''}</button>)}</div><div className="monthly-theme-fields"><h3>{monthNames[month-1]} · {monthly.title}</h3><label>Colour theme<select value={monthly.season} onChange={e=>update('season',e.target.value)}>{seasons.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>Festive decorations<select value={monthly.decoration||defaultFestivities[month]} onChange={e=>update('decoration',e.target.value)}>{festivalOptions.map(option=><option key={option.id} value={option.id}>{option.name}</option>)}</select></label><label>Theme name<input required maxLength={80} value={monthly.title} onChange={e=>update('title',e.target.value)}/></label><label>Japanese title<input required maxLength={80} value={monthly.jp} onChange={e=>update('jp',e.target.value)}/></label><label className="wide">Motivation for visitors<textarea required maxLength={240} rows={3} value={monthly.motivation} onChange={e=>update('motivation',e.target.value)}/></label></div><label className="festival-decoration-switch"><input type="checkbox" checked={decorationsEnabled} onChange={e=>setDecorationsEnabled(e.target.checked)}/>Show festive decorations across the website</label><div className="festival-art-preview"><FestivalMotif festival={monthly.decoration||defaultFestivities[month]}/><div><strong>{festivalOptions.find(option=>option.id===(monthly.decoration||defaultFestivities[month]))?.name}</strong><p>Matching garlands, illustrated ornaments and decorative details appear around the header, course cards and learning pages. General keeps its original appearance.</p></div></div><p className="form-note">The month changes automatically in Sri Lanka time. Your saved message appears on the homepage and community page.</p></div>}
   {error&&<p className="error" role="alert">{error}</p>}<div className="form-footer"><button type="button" className="button" disabled={busy} onClick={()=>{setMode('manual');setChosen('general');}}>Choose General</button><button className="button primary" disabled={busy}>{busy?'Saving…':'Save website theme'}</button></div>
  </form>
 </Panel>;
}
