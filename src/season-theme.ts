import type { Row } from './domain';
import { defaultFestivities,validFestivity } from './festivity';
import type { Festivity } from './festivity';
export const seasons=[
 {id:'general',name:'General',jp:'いつもの',description:'Your current pink-and-white design, preserved.',color:'#ad477b',wash:'#fff3f8',motion:'petals',particle:'#efb4b0'},
 {id:'spring',name:'Spring',jp:'春',description:'Sakura pink, blossom cream and drifting petals.',color:'#a33167',wash:'#ffeef3',motion:'petals',particle:'#f1a7c1'},
 {id:'summer',name:'Summer',jp:'夏',description:'Fresh green, clear teal and leaves in the breeze.',color:'#176b5b',wash:'#eaf6ef',motion:'leaves',particle:'#76ab76'},
 {id:'autumn',name:'Autumn',jp:'秋',description:'Maple red, warm amber and falling maple leaves.',color:'#a04221',wash:'#fff0df',motion:'leaves',particle:'#d47434'},
 {id:'winter',name:'Winter',jp:'冬',description:'Ice blue, soft white and gentle falling snow.',color:'#32628c',wash:'#edf4fd',motion:'snow',particle:'#d5e9fc'},
] as const;
export type Season=typeof seasons[number]['id'];
export function validSeason(value:unknown):value is Season{return seasons.some(s=>s.id===value);}
export type MonthlyTheme={season:Season;title:string;jp:string;motivation:string;decoration?:Festivity};
export const monthlyThemes:Record<number,MonthlyTheme>={
 1:{season:'winter',title:'Japanese New Year',jp:'お正月',motivation:'A new year is a new page. Write one Japanese word on it today.'},
 2:{season:'winter',title:'Setsubun',jp:'節分',motivation:'Leave one old worry behind and make space for a new skill.'},
 3:{season:'spring',title:'Hinamatsuri',jp:'ひな祭り',motivation:'Small moments of practice grow into lasting confidence.'},
 4:{season:'spring',title:'Hanami',jp:'花見',motivation:'Notice how far you have come, then take one more step.'},
 5:{season:'spring',title:'Sakura',jp:'桜',motivation:'Like blossoms, progress arrives through patient care.'},
 6:{season:'summer',title:'Rainy season',jp:'梅雨',motivation:'A rainy day is a good day to learn one more phrase.'},
 7:{season:'summer',title:'Tanabata',jp:'七夕',motivation:'Make a wish, then give it a little practice today.'},
 8:{season:'summer',title:'Summer festival',jp:'夏祭り',motivation:'Bring curiosity to every new word you meet.'},
 9:{season:'autumn',title:'Moon viewing',jp:'月見',motivation:'Pause, reflect, and see the progress you have made.'},
 10:{season:'autumn',title:'Autumn colours',jp:'紅葉',motivation:'Every page you read adds colour to your journey.'},
 11:{season:'autumn',title:'Shichi-Go-San',jp:'七五三',motivation:'Celebrate the small milestones that brought you here.'},
 12:{season:'winter',title:'Christmas',jp:'クリスマス',motivation:'Give yourself the gift of one new Japanese sentence today.'},
};
export const monthNames=Array.from({length:12},(_,i)=>new Intl.DateTimeFormat('en-US',{month:'long'}).format(new Date(Date.UTC(2026,i,1))));
export function colomboMonth(date=new Date()){return Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Colombo',month:'numeric'}).format(date));}
export function monthlyThemeFor(row?:Row|null,date=new Date()):MonthlyTheme{
 const month=colomboMonth(date),fallback=monthlyThemes[month],saved=row?.monthlyThemes?.[String(month)];
 return {season:validSeason(saved?.season)?saved.season:fallback.season,title:typeof saved?.title==='string'&&saved.title.trim()?saved.title:fallback.title,jp:typeof saved?.jp==='string'&&saved.jp.trim()?saved.jp:fallback.jp,motivation:typeof saved?.motivation==='string'&&saved.motivation.trim()?saved.motivation:fallback.motivation,decoration:validFestivity(saved?.decoration)?saved.decoration:defaultFestivities[month]};
}
export function appearanceSeason(row?:Row|null,date=new Date()):Season{return row?.mode==='monthly'?monthlyThemeFor(row,date).season:validSeason(row?.season)?row.season:'general';}
export function appearanceRecord(season:unknown,previous?:Row):Row{
 if(!validSeason(season))throw Error('Choose General, Spring, Summer, Autumn or Winter.');
 return {...previous,id:'appearance',mode:'manual',season,manualFestivity:'none',generalTheme:'original-pink-white-v1',updatedAt:new Date().toISOString()};
}
export function manualFestivalRecord(season:unknown,design:unknown,previous?:Row):Row{
 if(!validFestivity(design))throw Error('Choose a festival design or General.');
 return {...appearanceRecord(season,previous),manualFestivity:design};
}
export function monthlyAppearanceRecord(values:Record<number,MonthlyTheme>,previous?:Row):Row{
 const all:Record<string,MonthlyTheme>={};
 for(let month=1;month<=12;month++){
  const item=values[month];
  if(!item||!validSeason(item.season)||!item.title.trim()||!item.jp.trim()||!item.motivation.trim())throw Error(`Complete the theme and motivation for ${monthNames[month-1]}.`);
  if(item.title.length>80||item.jp.length>80||item.motivation.length>240)throw Error(`Shorten the text for ${monthNames[month-1]}.`);
  all[String(month)]={season:item.season,title:item.title.trim(),jp:item.jp.trim(),motivation:item.motivation.trim(),decoration:validFestivity(item.decoration)?item.decoration:defaultFestivities[month]};
 }
 return {...previous,id:'appearance',mode:'monthly',monthlyThemes:all,generalTheme:'original-pink-white-v1',updatedAt:new Date().toISOString()};
}
