import type { Row } from './domain';

// Public, active course labels and IDs verified in the teacher's course list on 2 Dec 2026.
// Keep this small: full descriptions and materials are loaded from the live catalog.
export const publishedCourseSnapshot:Row[]=[
 {id:'al',title:'📚 AL Free Zone 🎓',category:'Advanced Level',access:'free',monthlyFee:0,published:true,active:true},
 {id:'bb5f0c45-7ab',title:'2027 AL Squad (Paper)',category:'A/L',access:'paid',monthlyFee:5000,published:true,active:true},
 {id:'17d40fa9-6fc',title:'2027 AL Squad (Theory)',category:'A/L',access:'paid',monthlyFee:5000,published:true,active:true},
 {id:'9c745a38-1cd',title:'2028 AL Squad (Theory)',category:'A/L',access:'paid',monthlyFee:5000,published:true,active:true},
 {id:'n4',title:'N4 (2026 - Dec)',category:'JLPT • JLCT • NAT• JFT • J.TEST • TOPJ',access:'paid',monthlyFee:5000,published:true,active:true},
];
