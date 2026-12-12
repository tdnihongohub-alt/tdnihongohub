// Link to the Japan Foundation's public files; no textbook or audio files are copied here.
const fs = require('node:fs');
const path = require('node:path');

const origin = 'https://www.irodori.jpf.go.jp';
const levels = ['starter', 'elementary01', 'elementary02', 'pre-intermediate'];
const plain = value => value.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const absolute = value => new URL(value, origin).href.replaceAll('[', '%5B').replaceAll(']', '%5D');

async function html(url) {
 const response = await fetch(url);
 if (!response.ok) throw Error(`${response.status} ${url}`);
 return response.text();
}
async function catalog(level) {
 const page = await html(`${origin}/en/${level}/pdf.html`);
 const list = page.match(/<ul class="lesson_list">([\s\S]*?)<\/ul>/)?.[1] || '';
 const cards = [...list.matchAll(/<li>\s*<div class="topic">([\s\S]*?)<\/li>/g)];
 const lessons = cards.map(([, card]) => {
  const spans = [...(card.match(/<h4>([\s\S]*?)<\/h4>/)?.[1] || '').matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g)].map(match => plain(match[1]));
  const number = Number(spans[0]?.match(/Lesson\s+(\d+)/)?.[1]);
  const topic = plain(card.match(/<h3[^>]*>[\s\S]*?<span[^>]*>Topic<\/span>\s*<span[^>]*>([\s\S]*?)<\/span>/)?.[1] || '');
  const pdf = card.match(/href="([^"]+\.pdf)"/)?.[1];
  const audioPage = card.match(/href="([^"]+\/audio\/lesson\d+\.html)"[^>]*>MP3 Play/)?.[1];
  if (!number || !spans[1] || !pdf || !audioPage) throw Error(`Missing ${level} lesson metadata: ${spans.join(' / ')}`);
  return { id: `${level}-${number}`, level, number, topic, title: spans[1], pdfUrl: absolute(pdf), audioPageUrl: absolute(audioPage) };
 });
 if (lessons.length !== 18 || lessons.some((lesson, index) => lesson.number !== index + 1)) throw Error(`Expected 18 ordered lessons in ${level}; found ${lessons.length}`);
 let next = 0;
 async function worker() {
  while (next < lessons.length) {
   const index = next++;
   const page = await html(lessons[index].audioPageUrl);
   const urls = [...page.matchAll(/<source\s+src="([^"]+\.mp3)"/g)].map(match => absolute(match[1]));
   if (!urls.length) throw Error(`No audio tracks for ${lessons[index].id}`);
   lessons[index].tracks = [...new Set(urls)];
  }
 }
 await Promise.all(Array.from({ length: 5 }, worker));
 return lessons;
}

Promise.all(levels.map(catalog)).then(groups => {
 const entries = groups.flat();
 fs.writeFileSync(path.join(__dirname, '..', 'src', 'irodori-catalog.json'), JSON.stringify(entries, null, 2) + '\n');
 console.log(`Linked ${entries.length} official Irodori lessons with ${entries.reduce((sum, lesson) => sum + lesson.tracks.length, 0)} audio tracks.`);
}).catch(error => { console.error(error); process.exitCode = 1; });
