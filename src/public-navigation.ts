export const freeCoursesPath='/courses?access=Free';
export const publicRecordingsPath='/courses?view=recordings';
export const publicNavigation=[
 {to:freeCoursesPath,label:'Free courses'},
 {to:'/writing',label:'Writing practice'},
 {to:'/vocabulary',label:'Vocabulary'},
 {to:'/interview',label:'Interview practice'},
 {to:'/irodori',label:'Irodori lessons'},
 {to:'/learn',label:'Learning guides'},
 {to:'/community',label:'Our community'},
] as const;
