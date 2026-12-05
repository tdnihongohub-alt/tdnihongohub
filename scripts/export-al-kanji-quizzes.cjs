// Local content export only; this script never connects to Firebase.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const app=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'td-al-kanji-'));
const output=process.argv[2];
if(!output)throw Error('Pass an output JSON path.');
const bundled=path.join(tmp,'quiz-content.cjs');
require(path.join(app,'node_modules/esbuild')).buildSync({entryPoints:[path.join(app,'src/al-kanji-quizzes.ts')],bundle:true,platform:'node',format:'cjs',outfile:bundled});
const {alKanjiTopics,alKanjiQuizzes,alKanjiLessonRecords,alKanjiQuizRecord}=require(bundled);
const now=new Date().toISOString(),courseId='al',batchId='MOD-bd3bad81-c57';
const manifest={edition:'2026-12-05',courseId,batchId,createdAt:now,summary:alKanjiTopics.map(t=>({topic:t.title,quizzes:alKanjiQuizzes.filter(q=>q.topicId===t.id).length})),lessons:alKanjiLessonRecords(courseId,batchId,now),assignments:alKanjiQuizzes.map(q=>alKanjiQuizRecord(q,courseId,batchId,now))};
fs.writeFileSync(path.resolve(output),JSON.stringify(manifest,null,2));
console.log(JSON.stringify({topics:manifest.lessons.length,quizzes:manifest.assignments.length,questions:manifest.assignments.reduce((n,a)=>n+a.formQuestions.length,0),summary:manifest.summary,output:path.resolve(output)},null,2));
fs.unlinkSync(bundled);fs.rmdirSync(tmp);
