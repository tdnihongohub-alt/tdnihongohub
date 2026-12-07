# A/L Kanji book and vocabulary coverage

Source supplied by the teacher on 7 December 2026: `D:/AL/AL Resource Books/AL_Kanji_Book_New_syllabus_1.pdf` (258 PDF pages). The complete book replaces the earlier, damaged OCR excerpt as the coverage reference.

The public collection contains **all 26 Kanji lessons**, **349 distinct lesson Kanji** and **1,431 vocabulary cards**. Each lesson brings its Kanji, animated writing/tracing, Japanese word forms, Hiragana, Sinhala meanings, review ticks, flashcards and automatically marked practice together. English is retained for search. Review ticks keep the original card IDs and remain local to the visitor's device.

`src/al-book-vocabulary.ts` completes the word tables from the earlier 12-lesson collection and adds lessons 13–26. The book's `ことば` rows are the vocabulary coverage unit; useful basic forms from the Kanji reading rows are also included. This is not a reproduction of the book's exercise passages or a claim that each incidental word in those passages is a separate card. The teacher's original supplementary cards are retained.

The scanned pages were rendered and locally OCR-assisted, with ambiguous text checked against page images. `tests/fixtures/al-book-vocabulary.json` preserves the lesson-by-lesson word-table checklist and printed source page numbers. PDF page numbers are two greater than the printed body page numbers. The book's vocabulary sections run from printed page 53 to 229. English glosses were translated into Sinhala, with context retained (e.g. free/charged access, clinical versus everyday vocabulary).

Normalizations and corrections:

- Age-counter 才 is also written 歳. Both forms are taught; established cards use 歳 in age compounds.
- Standard spelling variants such as 入り口/入口, 本だな/本棚 and 早口ことば/早口言葉 count as the same word. お風呂 and 風呂 differ only in the polite prefix.
- 十分（時間） and 十分（程度） distinguish ten minutes from enough. 一日（日付） and 一日（期間） distinguish the first day of a month from a one-day duration. 足（助数詞） distinguishes the footwear-pair counter from 足, a foot.
- One representative reading per word keeps practice answers unambiguous; e.g. 木の葉 uses このは (the book also prints きのは).
- Full-page inspection corrected the earlier syllabus-image transcription: lesson 3 ends with 年, lesson 5 includes 来, lesson 18 includes 名・元・単, and lesson 26 includes 練. The source title for lesson 13 is ラヒルさんは外で遊んでいます.
- Writing stroke data comes from the existing pinned KanjiVG revision, with attribution and CC BY-SA license retained. 単 was added from that same revision.

Public URL: `/vocabulary`. Shared lessons: `/vocabulary?lesson=activity-26`. Writing links select the same lesson at `/writing?set=al&lesson=26`; writing pages link back to its vocabulary. No sign-in, enrollment or Firestore reads are needed for this bundled learning collection. The app must be opened online once on a device before offline use; external streaming videos are not downloaded.

Teachers can choose any of the 26 lessons in the existing vocabulary importer for notes, flashcards or quizzes (20 questions per quiz). Public practice scores remain local practice results, not teacher-marked submissions.

Earlier reference checks retained: [NINJAL: 歳 and 才](https://kotoba.ninjal.ac.jp/qa/yokuaru/qa-07/), [Kanji Pedia: 寒気](https://www.kanjipedia.jp/kotoba/0001071800), [Kanji Pedia: 白髪](https://www.kanjipedia.jp/kotoba/0005609500).
