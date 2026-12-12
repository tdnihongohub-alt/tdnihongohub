import { learningGuides } from './learning-guides';
export const siteOrigin='https://tdnihongohub.com';
export const publicPages:Record<string,{title:string;description:string}>={
 '/irodori':{title:'Irodori lessons and listening',description:'Practise with Irodori Starter, Elementary 1, Elementary 2 and Pre-Intermediate lesson PDFs and listening audio.'},
 '/':{title:'Learn Japanese',description:'Learn Japanese with TD Nihongo HUB. Explore online classes, original learning guides, free lessons and guided practice.'},
 '/courses':{title:'Free Japanese courses and public recordings',description:'Browse free Japanese courses, notes, quizzes and public recordings at TD Nihongo HUB. Paid modules require teacher approval.'},
 '/vocabulary':{title:'Japanese vocabulary practice',description:'Learn Japanese vocabulary with Hiragana readings, Sinhala meanings, colourful flashcards and timed practice. Explore 26 A/L Kanji-book lessons, い形容詞, な形容詞 and N5 verbs; available offline after your first visit.'},
 '/writing':{title:'Hiragana, Katakana and Kanji writing',description:'Practise Japanese writing with colour-coded stroke order, animated replay and finger or mouse tracing. Free Hiragana, Katakana and starter Kanji cards.'},
 '/interview':{title:'Japanese interview practice',description:'Practise 200 Japanese job and student visa interview questions with answer patterns, Japanese voice playback and speaking prompts.'},
 '/learn':{title:'Japanese learning guides',description:'Read free Japanese guides with worked examples and practice answers. Study kana, introductions, particles and N5/N4 preparation.'},
 '/community':{title:'Our community',description:'Join TD Nihongo HUB on YouTube and WhatsApp. Find your Japanese learning squad and follow our latest community updates.'},
 '/about':{title:'About TD Nihongo HUB',description:'Learn about the Japanese teaching approach at TD Nihongo HUB and explore live classes, recordings and guided practice.'},
 '/contact':{title:'Contact TD Nihongo HUB',description:'Contact TD Nihongo HUB for Japanese class enquiries, enrolment help, account support and learning-material corrections.'},
 '/privacy':{title:'Privacy Policy',description:'Read how TD Nihongo HUB handles account details, class records, learning activities, payments and third-party services.'},
 ...Object.fromEntries(learningGuides.map(g=>[`/learn/${g.slug}`,{title:g.title,description:g.description}])),
};
export function pageMetadata(path:string):{title:string;description:string;canonical:string;index:boolean}{
 const normalized=path==='/'?path:path.replace(/\/$/,'');
 if(normalized==='/free-lessons')return {...pageMetadata('/courses'),index:false};
 const shared=normalized.match(/^\/share\/(lesson|quiz|flashcards)\/[^/]+$/);
 if(/^\/courses\/[^/]+\/learn$/.test(normalized))return {title:'Free learning | TD Nihongo HUB',description:'Explore published free lessons and practice. Paid modules require sign-in and teacher approval.',canonical:siteOrigin+normalized,index:false};
 if(shared)return {title:`Shared ${shared[1]} | TD Nihongo HUB`,description:'Open a published TD Nihongo HUB lesson or quiz without enrolling.',canonical:siteOrigin+normalized,index:false};
 const page=publicPages[normalized];
 const privatePage=/^\/(student|teacher|login)(\/|$)/.test(normalized);
 return {title:`${page?.title||(privatePage?'Learning workspace':'Page not found')} | TD Nihongo HUB`,description:page?.description||'Sign in to your TD Nihongo HUB learning workspace.',canonical:siteOrigin+(page?normalized:'/'),index:!!page};
}
