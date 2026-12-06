import type { Row } from './domain';
export const festivalOptions=[
 {id:'none',name:'No decorations'},
 {id:'new-year',name:'New Year · bamboo & kagami mochi'},
 {id:'setsubun',name:'Setsubun · beans & oni mask'},
 {id:'hinamatsuri',name:'Hinamatsuri · dolls & peach blossoms'},
 {id:'hanami',name:'Hanami · sakura & lanterns'},
 {id:'sakura',name:'Sakura · flowering branches'},
 {id:'rain',name:'Rainy season · umbrellas & hydrangeas'},
 {id:'tanabata',name:'Tanabata · bamboo & wish papers'},
 {id:'matsuri',name:'Summer festival · lanterns & fireworks'},
 {id:'tsukimi',name:'Moon viewing · moon & rice dumplings'},
 {id:'momiji',name:'Autumn · maple leaves'},
 {id:'shichigosan',name:'Shichi-Go-San · celebratory candy bags'},
 {id:'christmas',name:'Christmas · trees, gifts & lights'},
] as const;
export type Festivity=typeof festivalOptions[number]['id'];
export const defaultFestivities:Record<number,Festivity>={1:'new-year',2:'setsubun',3:'hinamatsuri',4:'hanami',5:'sakura',6:'rain',7:'tanabata',8:'matsuri',9:'tsukimi',10:'momiji',11:'shichigosan',12:'christmas'};
export const validFestivity=(value:unknown):value is Festivity=>festivalOptions.some(option=>option.id===value);
export function selectedFestival(row?:Row|null,date=new Date()):Festivity{
 if(row?.mode==='manual')return validFestivity(row.manualFestivity)?row.manualFestivity:'none';
 if(row?.mode!=='monthly')return 'none';
 const month=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Colombo',month:'numeric'}).format(date));
 const saved=row.monthlyThemes?.[String(month)]?.decoration;
 return validFestivity(saved)?saved:defaultFestivities[month];
}
export function festivityFor(row?:Row|null,date=new Date()):Festivity{return row?.decorationsEnabled===false?'none':selectedFestival(row,date);}
