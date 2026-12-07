# Activity vocabulary

Prepared from the user's pasted activity scan, supplied 7 December 2026 (`718fb594-679f-4cb4-a05f-b2720213df18/Pasted text.txt`). The scan covers lessons 1–12, printed pages approximately 53–138. Its Japanese OCR is severely corrupted. The readable English word glosses and the existing teacher-supplied 26-lesson Kanji syllabus identify the vocabulary groups.

`src/activity-vocabulary.ts` restores readable headwords, contextual readings and Sinhala translations. It is a vocabulary collection, not a transcription of the illegible exercise sentences. Proper names and text that could not be recovered confidently were omitted. Each card has a stable lesson-scoped ID. English is retained as a search aid; study cards use Japanese and Sinhala.

Context distinguishes 十分（時間）, ten minutes, from 十分（程度）, enough. Only one representative reading is taught for a word with multiple acceptable readings. 才 is retained from the scan as an age counter; it also has its own meaning of talent. Existing teacher content and paid modules are unchanged.

Reference checks:

- [National Institute for Japanese Language and Linguistics: 歳 and 才](https://kotoba.ninjal.ac.jp/qa/yokuaru/qa-07/)
- [Kanji Kentei Foundation, Kanji Pedia: 寒気](https://www.kanjipedia.jp/kotoba/0001071800)
- [Kanji Kentei Foundation, Kanji Pedia: 白髪](https://www.kanjipedia.jp/kotoba/0005609500)

Vocabulary is bundled with the public application and available at `/vocabulary`. Browser-local review ticks do not create student submissions or teacher marks. The existing flashcard player supplies timed questions, scoring, correct-answer review and sound controls.
