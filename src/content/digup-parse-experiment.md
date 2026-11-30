# Search evaluation: DigUp file search, local OCR and code search

DigUp is a Mac app from another developer. It finds files by meaning instead of by file name. I tested it with ten questions about ten files: papers, scans, diagrams and notes. For nine, the right page or file was in its top three results. That included two scanned files. I made them from clean pages and added only light damage, so they are synthetic and easy scans.

One question missed. It asked about a results table on one page of a research paper. DigUp put that paper first but pointed to a different page. To fix this, I tried turning the paper into plain text with a text reader and giving DigUp that text too. With either of two readers, Tesseract or OCRia-nano, the right page still did not appear in the results at DigUp's normal settings. The other nine ranks did not change.

Code, results and corrections are in a trimmed public copy: [github.com/Sakethv7/DigUP-OCRn-io](https://github.com/Sakethv7/DigUP-OCRn-io). Four private test files and the raw search results are left out, so it cannot re-run the whole test. It also holds the code search test described at the end, with its saved results and a script that recounts the scores, and the later checks dated 2026-11-30.

## The tools

- **OCR** (optical character recognition) is software that reads text from a picture of a page.
- **Tesseract** is a long-standing open-source OCR program.
- **LiteParse** is an open-source tool from LlamaIndex, a company that makes document software for AI. It turns a PDF into plain text and keeps page numbers. It uses an OCR program to read pictures.
- **OCRia-nano** is a small LlamaIndex model that runs inside LiteParse, on my own Mac.

In this note, a "text reader" means LiteParse running with Tesseract or with OCRia-nano.

## Why the page missed

Claude checked this on 2026-11-30, after the results. These checks help explain the miss. They do not change any score.

**One result for each file.** In the saved DigUp results of these tests, no list names the same file twice. So I think DigUp shows each file once, with one page. I did not find this in its documentation.

DigUp ranked the paper first, and the page it showed was not page 6. With no text reader, it showed page 20. With either reader, it showed page 7 for the original paper.

**A hidden cutoff.** DigUp drops results that do not stand out enough. Claude ran the same question again with that cutoff almost switched off. In the runs with a text reader, the text file for page 6 then appeared, at 12th place with Tesseract and 11th with OCRia-nano. So the cutoff had hidden it. It was still below the top ten, and the test needed the top three. Without a text reader, page 6 still did not appear.

I do not know why DigUp rated other pages higher.

## What the readers did to the table

The question needed two rows of one table. In both readers' text, the values from those rows were there, but the table's shape was damaged. With Tesseract, parts of the two rows ran together, and other numbers moved away from their column labels. With OCRia-nano, one row lost its name, and two numbers in the other row appeared in swapped order.

A better search rank would not fix this. A person who copied a number from either text could attach it to the wrong label.

## How much to trust this

I ran the test with Claude, an AI coding assistant. Claude wrote the questions and the expected pages from the files before any text reader ran on them. Claude also wrote the scripts, ran the test and checked the one table page. I approved the question set before the runs.

- Only one file failed, so this is one example. It is not a general verdict on either text reader.
- A question passed when the right page or file ranked in the top three. My rules also asked for the answer to show in the result. The script did not check that, and no person did. Nobody checked that.
- No person has checked any of the readers' pages.
- Neither scan missed, so no scan went to a text reader. This test says nothing about hard real scans.

## What I decided

I keep DigUp as it is. The paper already contained its own text, and DigUp had indexed page 6. So I will not add this step for text PDFs with dense tables. That choice rests on one paper. I would test again if I find a real scan that DigUp misses.

## A second test: finding things in code

*Added 2026-11-29. This is a separate test. It does not use either text reader.*

DigUp can also search code. Claude tested it on [geo-agent-bench](https://github.com/Sakethv7/geo-agent-bench), one of my public code projects. The other side was a keyword search that Claude wrote. It looks for the words in the question and ranks a piece of a file higher when it holds more of them. Both searched the same pieces of the files.

The main count used nine questions about what the code does, such as where it checks a signature. A search scored when its top three results included at least one line of the expected code.

- DigUp scored on 3 of the 9 questions. The keyword search scored on none.
- Neither one put the right code first on any of the nine.
- Before the run, I approved a rule: a lead of 3 or more questions counts as a win. So under that rule, DigUp helped.
- This is the smallest gap that wins. It is too small to be statistical proof.

**A later check found an unfair part.** Claude checked this on 2026-11-30. DigUp's lists showed each file once. The keyword search could fill its list with many pieces of one file.

Claude scored the keyword search again with one piece per file. In the top three, it still scored on none of the nine. In the top ten, it rose from 1 to 4 questions. DigUp scored on 7 in the top ten. This check came after the results, so it does not change the rule's verdict.

The public copy cannot repeat this later check, because it needs a saved search index that is not in it.

Other limits remain. Claude wrote the questions, the expected answers, the keyword search and the scoring code. No person checked the answers. Written documents filled most of the top three places for both searches, and only code counted as correct. A person using VS Code, a common code editor, can limit a search to code files, and this keyword search could not. So this test does not show that DigUp beats VS Code search or helps my daily work.
