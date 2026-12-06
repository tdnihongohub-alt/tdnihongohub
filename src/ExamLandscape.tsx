/** Decorative, theme-coloured Japanese motifs; no external image requests. */
export function ExamLandscape(){
 return <div className="exam-landscape" aria-hidden="true">
  <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
   <defs><pattern id="exam-waves" width="120" height="65" patternUnits="userSpaceOnUse"><path d="M-60 65a60 60 0 0 1 120 0m-100 0a40 40 0 0 1 80 0m-60 0a20 20 0 0 1 40 0m40 0a60 60 0 0 1 120 0m-100 0a40 40 0 0 1 80 0m-60 0a20 20 0 0 1 40 0" fill="none" stroke="currentColor" strokeWidth="1.5"/></pattern></defs>
   <circle className="exam-art-sun" cx="1120" cy="225" r="115"/>
   <path className="exam-art-mountain" d="M650 820 1060 340 1440 820Z"/>
   <path className="exam-art-snow" d="m940 480 120-140 116 147-75-31-39 24-38-25-40 30Z"/>
   <path className="exam-art-hills" d="M0 800q180-190 380-50t370 0 350-20 340-65v235H0Z"/>
   <path className="exam-art-waves" d="M0 800h1440v100H0Z" fill="url(#exam-waves)"/>
   <g className="exam-art-torii" fill="currentColor"><path d="m110 630 230 0 15 17-260-1Z M125 660h205v12H125Z M145 645h14l-6 162h-17Z M297 645h14l9 162h-17Z M217 646h12v22h-12Z"/><path d="M90 622q135 17 270 0l-4 13q-131 15-262 0Z"/></g>
   <g className="exam-art-branch" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round"><path d="M-20 115q140 100 340 90m-230-62 40-70m35 100 44-55m50 82 54 54"/></g>
   {[{x:120,y:80},{x:208,y:119},{x:300,y:202},{x:270,y:245},{x:58,y:146},{x:353,y:180}].map((p,i)=><g className="exam-art-blossom" key={i} transform={`translate(${p.x} ${p.y}) rotate(${i*25})`}>{[0,72,144,216,288].map(a=><ellipse key={a} cx="0" cy="-12" rx="10" ry="15" transform={`rotate(${a})`}/>)}<circle r="4"/></g>)}
  </svg>
  <span className="exam-art-calligraphy" lang="ja">一歩ずつ</span>
  <span className="exam-art-caption">富士山 · 桜 · 青海波 <span>Mount Fuji · Sakura · Waves of good fortune</span></span>
 </div>;
}
