// Reproducible import of ordered centre-line paths from the official KanjiVG data.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
(async()=>{
 const root=path.resolve(__dirname,'..'),tmp=path.join(os.tmpdir(),'td-writing-'+process.pid+'.cjs');
 require('esbuild').buildSync({entryPoints:[path.join(root,'src/writing-characters.ts')],bundle:true,platform:'node',format:'cjs',outfile:tmp});
 const {writingCharacters}=require(tmp);fs.unlinkSync(tmp);
 const existing=JSON.parse(fs.readFileSync(path.join(root,'public/credits/kanjivg-strokes.json'),'utf8'));
 const revision=existing.revision;
 const characters=[...new Set(writingCharacters.flatMap(entry=>Array.from(entry.character)))];
 const records={},missing=characters.filter(character=>{if(existing.characters[character]){records[character]=existing.characters[character];return false;}return true;});
 for(let start=0;start<missing.length;start+=6){const result=await Promise.allSettled(missing.slice(start,start+6).map(async(character)=>{
  const code=character.codePointAt(0).toString(16).padStart(5,'0'),url=`https://raw.githubusercontent.com/KanjiVG/kanjivg/${revision}/kanji/${code}.svg`;
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(character+': '+response.status);const xml=await response.text();
  const paths=[...xml.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*\/?\s*>/g)].map(m=>m[1]);
  const labels=[...xml.matchAll(/<text\s+transform="matrix\(1 0 0 1 ([\d.-]+) ([\d.-]+)\)"[^>]*>(\d+)<\/text>/g)].map(m=>({x:+m[1],y:+m[2],number:+m[3]}));
  if(!paths.length||labels.length!==paths.length||labels.some((label,i)=>label.number!==i+1))throw Error('Incomplete stroke data for '+character);
  records[character]={paths,labels};
 }));for(const item of result)if(item.status==='rejected')throw item.reason;}
 fs.writeFileSync(path.join(root,'public/credits/kanjivg-strokes.json'),JSON.stringify({source:'KanjiVG',revision,license:'CC BY-SA 3.0',viewBox:109,characters:records}));
 const license=await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/${revision}/COPYING`);if(!license.ok)throw Error('Could not fetch data license');
 fs.mkdirSync(path.join(root,'public/credits'),{recursive:true});fs.writeFileSync(path.join(root,'public/credits/KanjiVG-COPYING.txt'),await license.text());
 const attribution=path.join(root,'public/credits/KanjiVG-ATTRIBUTION.txt');
 fs.writeFileSync(attribution,fs.readFileSync(attribution,'utf8').replace(/The \d+ character files/,`The ${Object.keys(records).length} character files`));
 console.log(JSON.stringify({source:'KanjiVG',revision,characters:Object.keys(records).length}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
