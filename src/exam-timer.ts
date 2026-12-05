export function examTimer(date:string,time='00:00',now=Date.now()){
 const target=Date.parse(`${date}T${time||'00:00'}:00+05:30`);
 const total=Math.max(0,Math.ceil((target-now)/1000));
 return {target,total,days:Math.floor(total/86400),hours:Math.floor(total%86400/3600),minutes:Math.floor(total%3600/60),seconds:total%60};
}
