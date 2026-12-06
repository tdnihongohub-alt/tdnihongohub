import type { Row } from './domain';

// Published, active free courses observed in the signed-in homepage on 6 Dec 2026.
// Keep this small: full descriptions and materials are loaded from the live catalog.
export const publishedCourseSnapshot:Row[]=[
 {id:'al',title:'📚 AL Squad 🎓',category:'Advanced Level',access:'free',monthlyFee:0,published:true,active:true},
 {id:'4729e520-118',title:'📚 OL Squad 🎓',category:'O/L',access:'free',monthlyFee:0,published:true,active:true},
 {id:'squad-n4',title:'N4 squad',category:'N4',access:'free',monthlyFee:0,published:true,active:true,squadKey:'n4'},
 {id:'squad-n5',title:'N5 squad',category:'N5',access:'free',monthlyFee:0,published:true,active:true,squadKey:'n5'},
 {id:'e7e2ab80-0ca',title:'✨ Work/ Study in Japan – Interview Preparation',category:'Job/ Student Visa',access:'free',monthlyFee:0,published:true,active:true},
 {id:'n4',title:'N4 (2026 - Dec)',category:'JLPT • JLCT • NAT• JFT • J.TEST • TOPJ',access:'free',monthlyFee:0,published:true,active:true},
];
