# Testing local OCR as an upgrade to DigUp search

*Engineering case study · Search evaluation · DigUp, LiteParse, OCRia-nano*

Code, results and corrections are in a trimmed public copy: [github.com/Sakethv7/DigUP-OCRn-io](https://github.com/Sakethv7/DigUP-OCRn-io). Four private test files and the raw search results are left out, so it cannot re-run the whole test. It does not include the later code search test described at the end.

## The problem

DigUp is a Mac app that searches my files by meaning. It turns each file into an embedding, a list of numbers that sits close to other lists with similar meaning. The open question was whether local preprocessing would help it find hard pages, such as scans and dense tables.

LiteParse, an open-source parser from LlamaIndex, was the candidate. It runs locally and reads text with Tesseract, an open-source OCR (text-from-images) program, or with OCRia-nano, a small LlamaIndex model with an extra table model. LlamaIndex reports better benchmark scores for OCRia-nano. Those benchmarks do not use DigUp or my files.

I had three constraints: document contents stay on the Mac, no second search index goes into daily use, and no parser is adopted without a measured gain.

I ran this with Claude, an AI coding assistant. Claude wrote the questions, code and the one page review. I approved the frozen question set.

## The design

```text
freeze 10 files and 10 questions in git
  |
DigUp alone: expected page in top 3?
  |-- yes: done
  |-- no:
        parse offline with Tesseract,
        then with OCRia-nano
          |
        one text file per page, with source
          |
        index originals and new pages,
        ask all 10 questions again
          |
        review the page against its image
```

Only a miss goes to the parser, so the test asks one thing: does parsing recover what search lost? The second round asks all ten questions, so a loss on a passing question would also show. The cost of this choice is a small sample.

## Two guards that mattered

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

The check is indirect. If LiteParse renames that log line, the run stops. `SANDBOX` is a macOS sandbox rule that denies network access.

**The two engines render pages differently.** By default OCRia-nano draws a page at 250 dpi (dots per inch) and Tesseract at 150. Both runs used 250. The table model still runs only with OCRia-nano, so the comparison is between two packages and not two OCR cores.

## The result

DigUp alone ranked the expected page or file in its top three for 9 of 10 frozen questions, including both synthetic scans. The miss was page 6 of the LoRA paper, a public paper on adapting language models. DigUp's first result was page 20 of the same paper. Page 6 was not among the returned results in either parser run. DigUp returns at most ten and can leave results out. The other nine ranks did not move.

Claude reviewed page 6 against its image, looking at the two DeBERTa rows the question needed. Here are two lines of the Tesseract output. The first holds the start of one row and most of the next. The second, with the last LoRA values, appears 16 lines later. The rest of the first row sits on another line again:

```text
DeBXXL (FT)\* 1500.0M 91.8 **97.2** 92.0 72.0 DeBXXL (LoRA) 4.7M $91.9_{\pm .2}96.9_{\pm .2}$ $92.6_{\pm .6}$ $72.4_{\pm 1.1}96.0_{\pm .1}92.9_{\pm .1}$
$94.9_{\pm .4}$ $93.0_{\pm .2}$ **91.3**
```

OCRia-nano produced an HTML table. It put both row names in one cell and left the LoRA values in a later row with no name. In the other row it printed 96.0 before 72.0. On the page, 72.0 is the CoLA score and 96.0 is the QNLI score.

The values I would quote were present in both outputs. The link between each value and its label was not reliable.

## Why parsing did not help

The paper already contains its text, and page 6 was in the index. A later search with table keywords ranked the original page 6 first. I treat that as a clue only, because the query was written after the results were known. It suggests the miss came from the question's wording and not from unreadable text.

## Where the process fell short

The frozen rules were stricter than the run.

| Rule | What ran |
| --- | --- |
| A pass needs top three and visible evidence | The script scored rank only. No evidence was checked |
| A person checks each parsed page | No person checked any page. Claude checked 1 page of 26 per engine |
| A failed page stays out of the index | All pages were indexed before the review |
| 600 s per file, 100 MB of output | 600 s applied per call. The size limit was not enforced. Output was about 1.1 MB |

The first scoring code also demanded page numbers from Markdown files and images, which DigUp does not report. It showed three false misses. Claude fixed the code and ran the baseline again. The frozen questions did not change.

An earlier synthetic test page, outside the evidence, showed why page review matters: Tesseract read 5.9 as 59, and DigUp still ranked that page first.

## What this does not show

One failing document gives no statistical claim. The test says nothing about poor real scans: mine were synthetic, and neither was missed. No second reviewer exists. The OCRia-nano weights also carry their own license, a modified OpenRAIL-M with limits on some commercial uses, separate from LiteParse's Apache 2.0.

## Decision and next step

I reject this preprocessing for text-based PDFs with dense tables. The next test starts only with a real scan that DigUp misses. It needs new questions frozen first, evidence scored by the code, and a person reviewing pages before they are indexed.

## A second test: code search

*Added 2026-11-29. A separate test of DigUp's code index, with no OCR involved.*

DigUp can index source files and search them with a `code:` query. The question was whether it finds the right lines more often than a plain keyword search. The corpus was my public [geo-agent-bench](https://github.com/Sakethv7/geo-agent-bench) repository at commit `5382e9e`.

DigUp splits each file into stretches, which are short runs of lines. The keyword search ranked those same stretches by how many different question words they held, so neither method had a larger target. Questions, expected lines, scorer and pass rule were committed before either method searched the repository. The rule: a gap of 3 or more hits on behaviour questions, which describe what the code does, decides it.

| Questions | Expected lines found | DigUp | Keyword |
| --- | --- | --- | --- |
| 9 behaviour (decides) | in the top 3 | 3 | 0 |
| 9 behaviour | first | 0 | 0 |
| 5 naming a function, file or setting | in the top 3 | 3 | 1 |

The rule's verdict was that DigUp helped on behaviour questions in this repository. The gap of 3 is the minimum. DigUp still missed the top three on 6 of 9.

Two checks made after the run are not part of the rule. In the top ten, DigUp found the expected lines for 7 of 9 behaviour questions and keyword search for 1. In the top three on those questions, Markdown and HTML files took 21 of 27 places for DigUp and 24 for keyword search. Only source lines counted as correct.

The limits are large. Claude wrote 15 questions from the README before reading the source, then wrote the expected lines, the keyword search and the scorer. One question was dropped before the commit because the code held no answer. No person checked any answer. One hit covered only the start of the expected code. Neither method was limited to source files, as an editor search can be. VS Code was not tested. This is one repository and one run.
