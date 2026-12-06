import { createContext,useContext,useEffect,useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from './store';
import { configured } from './firebase';
import { subscribeAppearance } from './repository';
import { appearanceSeason,colomboMonth,manualFestivalRecord,monthNames,monthlyAppearanceRecord,monthlyThemes,seasons } from './season-theme';
import type { MonthlyTheme,Season } from './season-theme';
import type { Row } from './domain';
import { Panel } from './ui';
import { defaultFestivities,festivityFor,selectedFestival,validFestivity } from './festivity';
import type { Festivity } from './festivity';
import { FestivityContext,HeroDesignContext } from './festivity-context';
import { SiteFestiveDecorations } from './FestiveDecorations';
import { FestivalDesignGallery } from './FestivalDesignGallery';
import { festivalDesigns,heroArtwork } from './festival-designs';
import type { FestivalDesign } from './festival-designs';

const SeasonContext=createContext<Season>('general');
const AppearanceContext=createContext<Row|null|undefined>(undefined);
export const useAppearance=()=>useContext(AppearanceContext);
export const useSeason=()=>useContext(SeasonContext);
const appearanceCacheKey='td-public-appearance-v1';
function savedAppearance():Row|null{try{const row=JSON.parse(localStorage.getItem(appearanceCacheKey)||'null');return row?.id==='appearance'&&['monthly','manual'].includes(row.mode)?row:null;}catch{return null;}}

export function SeasonTheme({children}:{children:ReactNode}){
 const {data,demo}=useApp();const [live,setLive]=useState<Row|null|undefined>(),[cached,setCached]=useState(savedAppearance),[clock,setClock]=useState(()=>new Date());
 useEffect(()=>{setLive(undefined);if(demo||!configured)return;return subscribeAppearance(setLive,()=>setLive(undefined));},[demo]);
 useEffect(()=>{if(live===undefined)return;setCached(live);try{if(live)localStorage.setItem(appearanceCacheKey,JSON.stringify(live));else localStorage.removeItem(appearanceCacheKey);}catch{/* A saved theme is optional. */}},[live]);
 useEffect(()=>{const timer=setInterval(()=>setClock(new Date()),60000);return()=>clearInterval(timer);},[]);
 const row=demo?data.settings.find(s=>s.id==='appearance'):live===undefined?data.settings.find(s=>s.id==='appearance')||cached:live;
 const season=appearanceSeason(row,clock),festivity=festivityFor(row,clock),heroDesign=selectedFestival(row,clock);
 useEffect(()=>{document.documentElement.dataset.season=season;return()=>{delete document.documentElement.dataset.season;};},[season]);
 useEffect(()=>{document.documentElement.dataset.festivity=festivity;return()=>{delete document.documentElement.dataset.festivity;};},[festivity]);
 return <SeasonContext.Provider value={season}><AppearanceContext.Provider value={row}><HeroDesignContext.Provider value={heroDesign}><FestivityContext.Provider value={festivity}>{children}<SiteFestiveDecorations/></FestivityContext.Provider></HeroDesignContext.Provider></AppearanceContext.Provider></SeasonContext.Provider>;
}

function monthlyDrafts(row?:Row){return Object.fromEntries(Array.from({length:12},(_,index)=>{const month=index+1;return [month,{...monthlyThemes[month],decoration:defaultFestivities[month],...row?.monthlyThemes?.[String(month)]}];})) as Record<number,MonthlyTheme>;}
export function SeasonThemeEditor(){
 const {data,identity,save,notify}=useApp(),row=data.settings.find(s=>s.id==='appearance');
 const [chosen,setChosen]=useState<Season>(appearanceSeason(row)),[mode,setMode]=useState<'manual'|'monthly'>(row?.mode==='monthly'?'monthly':'manual');
 const [month,setMonth]=useState(colomboMonth()),[manualDesign,setManualDesign]=useState<Festivity>(selectedFestival(row));
 const [decorationsEnabled,setDecorationsEnabled]=useState(row?.decorationsEnabled!==false),[drafts,setDrafts]=useState(()=>monthlyDrafts(row));
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setChosen(appearanceSeason(row));setMode(row?.mode==='monthly'?'monthly':'manual');setManualDesign(selectedFestival(row));setDecorationsEnabled(row?.decorationsEnabled!==false);setDrafts(monthlyDrafts(row));},[row?.updatedAt]);
 if(!identity?.teacher)return null;
 const monthly=drafts[month],design=mode==='monthly'?monthly.decoration||defaultFestivities[month]:manualDesign,preview=heroArtwork(design);
 const update=(field:keyof MonthlyTheme,value:string)=>setDrafts(old=>({...old,[month]:{...old[month],[field]:value}}));
 function chooseDesign(item:FestivalDesign){
  if(mode==='manual'){setManualDesign(item.id);setChosen(item.season);}
  else setDrafts(old=>({...old,[month]:{...monthlyThemes[item.month],season:item.season,decoration:item.id}}));
  notify('Design selected. Save website theme to apply it.');
 }
 return <Panel className="section-gap season-editor" title="Website themes" description="Preview every monthly scene. Let the website change automatically, or keep any design you choose.">
  <form onSubmit={async event=>{event.preventDefault();setBusy(true);setError('');try{
   const next=mode==='monthly'?monthlyAppearanceRecord(drafts,row):manualFestivalRecord(chosen,manualDesign,row);
   await save('settings',{...next,decorationsEnabled});notify(mode==='monthly'?'Automatic monthly designs saved.':'Manual design saved. It stays active until you change it.');
  }catch(problem){setError((problem as Error).message);}finally{setBusy(false);}}}>
   <div className="theme-mode"><label><input type="radio" name="themeMode" checked={mode==='monthly'} onChange={()=>setMode('monthly')}/>Automatic · Change each month</label><label><input type="radio" name="themeMode" checked={mode==='manual'} onChange={()=>setMode('manual')}/>Manual · Keep one design</label></div>
   {mode==='monthly'?<div className="monthly-theme-editor"><div className="monthly-theme-months" role="group" aria-label="Edit month">{monthNames.map((name,index)=><button type="button" key={name} className={month===index+1?'active':''} onClick={()=>setMonth(index+1)}>{name.slice(0,3)}{colomboMonth()===index+1?' · Now':''}</button>)}</div><div className="monthly-theme-fields"><h3>{monthNames[month-1]} · {monthly.title}</h3><label>Homepage scene & decorations<select value={design} onChange={event=>{const found=festivalDesigns.find(item=>item.id===event.target.value);if(found)chooseDesign(found);else update('decoration','none');}}><option value="none">General · original illustration</option>{festivalDesigns.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>Colour theme<select value={monthly.season} onChange={event=>update('season',event.target.value)}>{seasons.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Theme name<input required maxLength={80} value={monthly.title} onChange={event=>update('title',event.target.value)}/></label><label>Japanese title<input required maxLength={80} value={monthly.jp} onChange={event=>update('jp',event.target.value)}/></label><label className="wide">Motivation for visitors<textarea required maxLength={240} rows={3} value={monthly.motivation} onChange={event=>update('motivation',event.target.value)}/></label></div><p className="form-note">The design changes automatically by the month in Sri Lanka time. Choose a month above to customise its scene and message.</p></div>:<>
    <label className="manual-design-field">Keep this homepage design<select aria-label="Manual festival design" value={manualDesign} onChange={event=>{if(!validFestivity(event.target.value))return;setManualDesign(event.target.value);const item=festivalDesigns.find(item=>item.id===event.target.value);setChosen(item?.season||'general');}}><option value="none">General · original illustration</option>{festivalDesigns.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
    <fieldset className="season-options" disabled={busy}><legend>Colour theme</legend>{seasons.map(item=><label key={item.id} className={`season-option ${item.id}`}><input type="radio" name="season" value={item.id} checked={chosen===item.id} onChange={()=>setChosen(item.id)}/><span className="season-swatch" aria-hidden="true"><i/>{item.jp}</span><strong>{item.name}</strong><small>{item.description}</small></label>)}</fieldset>
   </>}
   <div className="festival-main-preview"><img src={preview.src} alt={preview.alt} width="680" height="510"/><label className="festival-decoration-switch"><input type="checkbox" checked={decorationsEnabled} onChange={event=>setDecorationsEnabled(event.target.checked)}/>Show festive decorations across the website</label><p className="form-note">The homepage illustration follows your design. This switch controls the smaller ornaments on cards and headers.</p></div>
   <FestivalDesignGallery selected={design} mode={mode} month={month} onChoose={chooseDesign}/>
   {error&&<p className="error" role="alert">{error}</p>}<div className="form-footer"><button type="button" className="button" disabled={busy} onClick={()=>{setMode('manual');setChosen('general');setManualDesign('none');}}>Choose General</button><button className="button primary" disabled={busy}>{busy?'Saving…':'Save website theme'}</button></div>
  </form>
 </Panel>;
}
