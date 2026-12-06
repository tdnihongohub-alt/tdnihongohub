import { useLayoutEffect,useRef,useState } from 'react';
import type { CSSProperties } from 'react';

/** Fit the complete phrase and translation to the card, rather than the viewport. */
export function FlashcardText({text='',meaning,lang='ja'}:{text:string;meaning?:string;lang?:string}){
 const box=useRef<HTMLDivElement>(null),content=useRef<HTMLDivElement>(null);
 const initial=Array.from(text).length<=3?80:Array.from(text).length<=10?48:32;
 const [size,setSize]=useState(initial);
 useLayoutEffect(()=>{
  const outer=box.current,inner=content.current;if(!outer||!inner)return;
  let frame=0,active=true;
  const fit=()=>{if(!active)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   const max=Math.min(initial,outer.clientWidth*.3);let low=14,high=Math.max(low,max),best=low;
   for(let i=0;i<9;i++){const trial=(low+high)/2;inner.style.setProperty('--card-text-size',trial+'px');
    if(inner.scrollHeight<=outer.clientHeight&&inner.scrollWidth<=outer.clientWidth){best=trial;low=trial;}else high=trial;
   }
   inner.style.setProperty('--card-text-size',best+'px');setSize(best);
  });};
  const observer=new ResizeObserver(fit);observer.observe(outer);fit();
  void document.fonts?.ready.then(fit);
  return()=>{active=false;observer.disconnect();cancelAnimationFrame(frame);};
 },[text,meaning,initial]);
 return <div ref={box} className="flashcard-text-box"><div ref={content} className="flashcard-text-content" style={{'--card-text-size':size+'px'} as CSSProperties}><strong lang={lang}>{text}</strong>{meaning&&<span lang="si">{meaning}</span>}</div></div>;
}
