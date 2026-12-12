import { readable } from './domain';

export type ReminderLanguage='en'|'si';
export type ReminderKind='class'|'fees'|'homework';
type ReminderDetails={language:ReminderLanguage;kind:ReminderKind;name?:string;group?:string;month:string;lesson?:string;extra?:string};

const sinhalaMonths=['ජනවාරි','පෙබරවාරි','මාර්තු','අප්‍රේල්','මැයි','ජූනි','ජූලි','අගෝස්තු','සැප්තැම්බර්','ඔක්තෝබර්','නොවැම්බර්','දෙසැම්බර්'];
const sinhalaMonth=(month:string)=>{const number=Number(month.slice(5,7));return number>=1&&number<=12?`${month.slice(0,4)} ${sinhalaMonths[number-1]}`:month;};

export function reminderMessage({language,kind,name,group,month,lesson,extra}:ReminderDetails):string{
 const audience=name?.trim();
 const className=group?.trim()||(language==='si'?'අපගේ ජපන් පන්තිය':'our Japanese class');
 if(language==='si'){
  const greeting=audience?`${audience} වෙත,`:'සියලු දෙනාට,';
  const body=kind==='class'
   ?`${className} පිළිබඳ මතක් කිරීමකි. පන්ති කාලසටහන සහ Zoom සබැඳිය සඳහා ඔබගේ TD Nihongo HUB ශිෂ්‍ය පිටුව බලන්න.`
   :kind==='fees'
    ?`${className} සඳහා ${sinhalaMonth(month)} මාසයේ ගාස්තු තත්ත්වය පරීක්ෂා කරන්න. ඔබ දැනටමත් ගෙවා ඇත්නම්, ඔබගේ රිසිට්පත සුපුරුදු WhatsApp සංවාදය හරහා එවා ගෙවීම් යොමු අංකය ශිෂ්‍ය පිටුවෙහි ඇතුළත් කරන්න. මාසයේ පළමු සති දෙකෙන් පසුව ගෙවීමට තවත් කාලයක් අවශ්‍ය නම් කරුණාකර ගුරුතුමිය/ගුරුතුමා අමතන්න.`
    :`${className} සඳහා ඔබගේ ශිෂ්‍ය පිටුවෙහි පැවරුම් සහ ගුරු ප්‍රතිචාර බලන්න. ඔබගේ මීළඟ අභ්‍යාසය එහි ඇත.`;
  return [greeting,body,lesson?`පාඩම: ${lesson}`:'',extra?.trim()||'','ස්තුතියි,\nTD Nihongo HUB'].filter(Boolean).join('\n\n');
 }
 const greeting=`Hi ${audience||'everyone'},`;
 const body=kind==='class'?`A reminder about ${className}. Please check your TD Nihongo HUB student space for the class schedule and Zoom link.`
  :kind==='fees'?`A friendly reminder to check your ${readable(month)} fee status for ${className}. If you have already paid, please send your receipt through our usual WhatsApp conversation and submit the payment reference in your student portal. If you need more time beyond the first two weeks of the month, please contact your teacher.`
   :`Please check the assignments in your ${className} student space. Your next practice task or teacher feedback is ready for you.`;
 return [greeting,body,lesson?`Lesson: ${lesson}`:'',extra?.trim()||'','Thank you,\nTD Nihongo HUB'].filter(Boolean).join('\n\n');
}
