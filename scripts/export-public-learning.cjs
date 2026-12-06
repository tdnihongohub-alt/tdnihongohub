// Refresh the Hosting copy from a teacher export or an authenticated Firestore read.
// Never writes to Firestore; a failed export leaves the last published file intact.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const app=path.resolve(__dirname,'..');
function decode(v){if(v.stringValue!==undefined)return v.stringValue;if(v.integerValue!==undefined)return Number(v.integerValue);if(v.doubleValue!==undefined)return v.doubleValue;if(v.booleanValue!==undefined)return v.booleanValue;if(v.timestampValue!==undefined)return v.timestampValue;if(v.arrayValue)return(v.arrayValue.values||[]).map(decode);if(v.mapValue)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,v])=>[k,decode(v)]));return null;}
async function main(){
 const tables=['courses','batches','lessons','assignments','lessonNotes','flashcardDecks'];let data={};
 if(process.argv[2]==='--source')data=JSON.parse(fs.readFileSync(path.resolve(process.argv[3]),'utf8'));
 else if(process.argv[2]==='--live'){
  const token=process.env.GOOGLE_OAUTH_ACCESS_TOKEN;if(!token)throw Error('An authenticated teacher export token is required. No public files changed.');
  const project=process.env.FIREBASE_PROJECT_ID||'td-nihongo-hub';
  for(const table of tables){const rows=[];let next='';do{const url=new URL(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${table}`);url.searchParams.set('pageSize','1000');if(next)url.searchParams.set('pageToken',next);const response=await fetch(url,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`Public export stopped: ${table} HTTP ${response.status}. Last hosted copy kept.`);const page=await response.json();rows.push(...(page.documents||[]).map(d=>({id:d.name.split('/').at(-1),...Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,decode(v)]))})));next=page.nextPageToken||'';}while(next);data[table]=rows;}
 }else throw Error('Use --source teacher-export.json or --live with GOOGLE_OAUTH_ACCESS_TOKEN.');
 for(const table of tables)if(!Array.isArray(data[table]))throw Error('Missing export table: '+table);
 const tmp=path.join(os.tmpdir(),'td-public-export-'+process.pid+'.cjs');
 try{require('esbuild').buildSync({entryPoints:[path.join(app,'scripts/public-learning-export.ts')],bundle:true,platform:'node',format:'cjs',outfile:tmp});const {publicLearningExport}=require(tmp);const result=publicLearningExport(data);const target=path.join(app,'public/published-learning/catalog.json');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,JSON.stringify(result));console.log(JSON.stringify({publicExport:true,publishedAt:result.publishedAt,counts:Object.fromEntries(tables.map(t=>[t,result[t].length]))}));}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
