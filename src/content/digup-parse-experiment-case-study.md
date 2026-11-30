# Search evaluation: DigUp file search, local OCR and code search

*Engineering case study · Search evaluation · DigUp, LiteParse, OCRia-nano*

## The problem

DigUp is a Mac app from another developer that searches files by meaning. It turns file content into embeddings, which are lists of numbers that sit close together when their meanings are similar. I wanted to know whether local preprocessing would help it find pages that I expected to be hard: scans and dense tables.

LiteParse, an open-source parser from LlamaIndex, was the candidate. It runs locally. It reads text in pictures with an OCR (optical character recognition) engine. I used two: Tesseract, an open-source OCR program, and OCRia-nano, a small LlamaIndex model with an extra table model. LlamaIndex reports better benchmark scores for OCRia-nano. Those benchmarks do not use DigUp or my files.

I had three constraints: document contents stay on the Mac, no second search index goes into daily use, and no parser is adopted without a measured gain.

I ran this with Claude, an AI coding assistant. Claude wrote the questions, the expected pages, the code and the one page review. I approved the frozen question set.

Code, results and corrections for the parsing test are in a trimmed public copy: [github.com/Sakethv7/DigUP-OCRn-io](https://github.com/Sakethv7/DigUP-OCRn-io). Four private test files and the raw search results are left out, so it cannot re-run the whole test. It does not include the later code search test described at the end, or the later checks dated 2026-11-30.

## The design

```text
freeze 10 files and 10 questions in git
  |
DigUp alone: expected page or file in top 3?
  |-- yes: not parsed
  |-- no:
        parse offline with Tesseract,
        then with OCRia-nano
          |
        one text file per page, with source
          |
        index originals and new pages,
        ask all 10 questions again
          |
        review one page against its image
```

Only a miss goes to the parser, so the test asks one thing: does parsing recover what search lost? The second round asks all ten questions, so a loss on a passing question would also show. In that round, a hit on a new text file counted the same as a hit on the original page. The cost of this design is a small sample: one file reached the parser. The two synthetic scans passed, so neither was parsed.

## Two guards in the script

**The default engine changes after a download.** Once the OCRia-nano model is installed, LiteParse uses it unless told otherwise. A "Tesseract run" with no flag would have been an OCRia-nano run. The log does not name the engine either. So the script passes the engine every time and checks for a log line that only the OCRia-nano table model prints:

```python
r = subprocess.run([*SANDBOX, LIT, "parse", path, "--format", fmt,
                   "--ocr-backend", engine, "--dpi", "250",
                   "--target-pages", str(page)],
                   capture_output=True, text=True, timeout=TIME_LIMIT_S)
if r.returncode != 0:
    raise RuntimeError(r.stderr[-200:])
has_table_model = "table model" in r.stderr
if has_table_model != (engine == "ocria-nano"):
    raise s.ExperimentError(s.EXIT_ENGINE_MISMATCH,
                            f"log signature does not match {engine}")
```

The check is indirect. If LiteParse renames that log line, the run stops. The ledger records no run that stopped on this check. `SANDBOX` is a macOS sandbox rule that denies network access.

**The two engines render pages differently.** By default OCRia-nano draws a page at 250 dpi (dots per inch) and Tesseract at 150. Both runs used 250. The table model still runs only with OCRia-nano, so the comparison is between two packages and not two OCR cores.

## The result

DigUp alone ranked the expected page or file in its top three for 9 of 10 frozen questions, including both synthetic scans. Those scans were pages rendered at 150 dpi, then rotated by up to 0.7 degrees, blurred and given noise.

The miss was page 6 of the LoRA paper, a public paper on adapting language models. DigUp's first result was that paper, at page 20. At default settings, page 6 was not among the returned results with either parser. DigUp returns at most the number asked for, here ten, and can return fewer. The other nine ranks did not move.

Claude reviewed page 6 against its image, looking at the two DeBERTa rows the question needed. Here are two lines of the Tesseract output. The first holds the start of one row and most of the next. The second, with the last LoRA values, appears 16 lines later. The rest of the first row sits on another line again:

```text
DeBXXL (FT)\* 1500.0M 91.8 **97.2** 92.0 72.0 DeBXXL (LoRA) 4.7M $91.9_{\pm .2}96.9_{\pm .2}$ $92.6_{\pm .6}$ $72.4_{\pm 1.1}96.0_{\pm .1}92.9_{\pm .1}$
$94.9_{\pm .4}$ $93.0_{\pm .2}$ **91.3**
```

OCRia-nano produced an HTML table. It put both row names in one cell and left the LoRA values in a later row with no name. In the other row it printed 96.0 before 72.0. On the page, 72.0 is the CoLA score and 96.0 is the QNLI score. CoLA and QNLI are two language tests in the table.

The values the question needed were present in both outputs. The link between each value and its label was not reliable.

## What hid page 6

Claude ran these checks on 2026-11-30. They came after the results, so they explain and do not score.

**One entry per file.** In 68 saved DigUp result lists from the parsing and code tests, no list names a file twice. My reading is that DigUp shows each file once, at one location. I did not find this in its documentation or read its source. The paper itself ranked first in all three runs. At the default setting, the listed page was 20 with DigUp alone and 7 with either parser added. Each derived page was a separate file, so several could appear.

**The relevance cutoff.** DigUp has a `--zgate` setting for how far a meaning match must stand out (default 2.0). Claude ran the frozen question again, offline, on copies of the three saved indexes. At ten results, all three lists matched the original files and pages. Then only the cutoff changed, with the limit held at 60.

| Run | Results, default cutoff | Results, `--zgate -100` | Page 6 at `--zgate -100` |
| --- | --- | --- | --- |
| DigUp alone | 5 | 10 | not listed. The paper showed page 20 |
| Tesseract added | 12 | 38 | text file for page 6, 12th |
| OCRia-nano added | 12 | 36 | text file for page 6, 11th |

So the default cutoff hid both page 6 text files. With it lowered, they still sat below the top ten, and the test needed the top three. The miss stands. With the cutoff lowered, the original paper showed page 20 in all three runs. So the listed page depends on this setting, and I do not know how DigUp picks it.

A first try at this check passed the setting in the wrong form, so DigUp did not apply it. That try showed no change. A control run at the same result limit exposed the error, and the table above is the corrected run.

The paper already contains its text, and page 6 was in the index. A search with table keywords, written after the results, ranked the original page 6 first in both parser indexes. My guess is that the miss came from how the question's wording matched different pages, not from unreadable text. I have not tested that guess.

## Where the process fell short

The frozen rules were stricter than the run.

| Rule | What ran |
| --- | --- |
| A pass needs top three and visible evidence | The script scored rank only. No evidence was checked |
| A person checks each parsed page | No person checked any page. Claude checked 1 page of 26 per engine |
| A failed page stays out of the index | All pages were indexed before the review |
| 600 s per file, 100 MB of output | 600 s applied per call. The size limit was not enforced. Output was about 1.1 MB |

The first scoring code also demanded page numbers from Markdown files and images, which DigUp does not report. It showed three false misses. Claude fixed the code and ran the baseline again. The frozen questions did not change.

On an earlier synthetic test page, outside these results, Tesseract read 5.9 as 59. DigUp still ranked that page first. A rank alone does not show that the text is right.

## What this does not show

One failing document gives no statistical claim. Claude wrote the questions while reading the files, so I do not know how DigUp does on questions written from memory. The test says nothing about poor real scans: mine were synthetic and lightly damaged. No second reviewer exists. The OCRia-nano weights also carry their own license, a modified OpenRAIL-M with limits on some commercial uses, separate from LiteParse's Apache 2.0.

## Decision and next step

I do not add this step for text PDFs with dense tables. The evidence is one paper. The next test starts only with a real scan that DigUp misses. It needs new questions frozen first, evidence scored by the code, and a person reviewing pages before they are indexed.

## A second test: code search

*Added 2026-11-29. A separate test of DigUp's code index, with no OCR involved.*

DigUp can index source files and search them with a `code:` query. The question was whether it finds the right lines more often than a keyword search. The corpus was my public [geo-agent-bench](https://github.com/Sakethv7/geo-agent-bench) repository at commit `5382e9e`.

DigUp splits each file into stretches, which are short runs of lines. The keyword search ranked those same stretches by how many different question words they held, then by total matches. Questions, expected lines, scorer and pass rule were committed before either method searched the repository. I approved the rule: a gap of 3 or more top-three hits on behaviour questions, which describe what the code does, decides it. The margin was a judgment call and not a statistical test.

| Questions | Expected lines found | DigUp | Keyword |
| --- | --- | --- | --- |
| 9 behaviour (decides) | in the top 3 | 3 | 0 |
| 9 behaviour | first | 0 | 0 |
| 5 naming a function, file or setting | in the top 3 | 3 | 1 |

The rule's verdict was that DigUp helped on behaviour questions in this repository. The gap of 3 is the minimum. DigUp still missed the top three on 6 of 9.

**An imbalance found later (2026-11-30).** No saved DigUp list names a file twice. The keyword lists often did, so one long document could take several places. Claude reran the frozen keyword search, confirmed that its top ten matched the saved lists, and then kept only the best stretch per file.

| Behaviour questions (9), expected lines found | DigUp | Keyword as frozen | Keyword, one per file |
| --- | --- | --- | --- |
| in the top 3 | 3 | 0 | 0 |
| in the top 10 | 7 | 1 | 4 |

The top-three result did not change. Much of the top-ten gap did. On the 5 naming questions, one stretch per file left the top three at 1 and raised the top ten from 4 to 5. These counts come after the results and do not change the verdict.

In the frozen top three on behaviour questions, Markdown and HTML files took 21 of 27 places for DigUp and 24 for keyword search. Only source lines counted as correct.

The limits are large. Claude wrote 15 questions from the README before reading the source, then wrote the expected lines, the keyword search and the scorer. One question was dropped before the commit because the code held no answer. No person checked any answer. One DigUp hit covered only the start of the expected code. Neither method was limited to source files, as an editor search can be. VS Code was not tested. This is one repository and one run.
