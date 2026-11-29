# Testing local OCR as an upgrade to DigUp search

*Research note · Search evaluation · DigUp, LiteParse, OCRia-nano*

Code, results and corrections are in a trimmed public copy: [github.com/Sakethv7/DigUP-OCRn-io](https://github.com/Sakethv7/DigUP-OCRn-io). Four private test files and the raw search results are left out, so it cannot re-run the whole test. It does not include the later code search test described at the end.

## DigUp did well. I tried to close one gap.

DigUp is a Mac app that finds files by meaning instead of by file name. This test asked it ten questions about ten files: papers, scans, diagrams and notes. For nine, the right page or file was in its top three results. That included both test scans, with no extra tool.

One question missed. It asked about a results table in a research paper, and the right page was not among DigUp's results. DigUp returns ten at most and can leave results out. The upgrade to try was to turn that paper into clean text and give DigUp the text as well. Two text readers were tried, Tesseract and OCRia-nano. Neither one changed the result.

## What the tools are

- **OCR** (optical character recognition) is software that reads text from a picture of a page.
- **Tesseract** is a long-standing open-source OCR program.
- **LiteParse** is an open-source tool from LlamaIndex, a company that makes document software for AI. It turns a PDF into plain text and keeps page numbers.
- **OCRia-nano** is a small LlamaIndex model that runs inside LiteParse, on my own Mac.

## What the readers did to the table

The question needed two rows of one table. In both readers' text, I found those rows' values, but the table's shape was damaged. One reader ran parts of the two rows together and moved other numbers away from their column labels. The other left one row without its name and printed two numbers of the other row in swapped order.

So even a better search rank would not have made this text safe to quote.

## How much to trust this

I ran the test with Claude, an AI coding assistant. Claude wrote the questions and scripts, ran the test and checked that one page. I approved the question set before the runs.

- Only one file failed, so this is one example. It is not a general verdict on either reader.
- A pass was counted when the right page ranked in the top three. My rules also asked for the answer to show in the result. Nobody checked that.
- No person has checked any of the readers' pages.
- My two scanned files were synthetic: pages of a public paper that I deliberately made look scanned. DigUp ranked both in its top three without help, so the test says nothing about hard real scans.

## What I decided

I keep DigUp as it is. For PDFs that already contain their text, with dense tables, I will not add this step. I would test again if I find a real scan that DigUp misses.

## A second test: finding things in code

*Added 2026-11-29. This is a separate test. It does not use either text reader.*

DigUp can also search code. Claude tested it on [geo-agent-bench](https://github.com/Sakethv7/geo-agent-bench), one of my public code projects. The test set it against a simple keyword search, which looks for the words in the question. A script ran both on the same pieces of the files.

The main count used nine questions about what the code does, such as where it checks a signature. A search scored when the expected code appeared in its top three results, with at least one matching line.

- DigUp scored on 3 of the 9 questions. The keyword search scored on none.
- Neither one put the right code first on any of the nine.
- Under the rule fixed before the run, which I approved, this counts as DigUp helping. It is the smallest gap that counts: one fewer hit would have meant no clear difference.

Claude wrote the questions, the expected answers, the keyword search and the scoring code. No person checked the answers. For both searches, written documents filled most of the top three places, and only code counted as correct. The keyword search could not be limited to code files, which a person using a code editor can do. So this test does not show that DigUp beats the search in VS Code, a common code editor, or that it helps my daily work.
