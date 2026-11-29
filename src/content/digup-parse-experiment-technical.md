# Testing local OCR as an upgrade to DigUp search

*Technical report · Search evaluation · DigUp 0.6.1, LiteParse 2.21.2, OCRia-nano 1.0.0*

Code, results and corrections are in a trimmed public copy: [github.com/Sakethv7/DigUP-OCRn-io](https://github.com/Sakethv7/DigUP-OCRn-io). Four private test files and the raw search results are left out, so it cannot re-run the whole test. It does not include the later code search test described at the end.

## Question and answer

**Question:** for files that DigUp (a Mac app that searches files by meaning) misses, does adding LiteParse text change the rank of the expected page? LiteParse is an open-source parser from LlamaIndex. It was run with Tesseract (open-source OCR, text from images) and with OCRia-nano (a small LlamaIndex model).

**Answer:** no, for the one miss (n=1). Decision: do not add this step for text-based PDFs with dense tables. Scans are untested as a failure case.

**Roles:** Claude, an AI coding assistant, wrote the questions and scripts, ran the stages and did the only page review. I approved the frozen set.

## Method

| Item | Value |
| --- | --- |
| Machine | Apple M4, macOS 27.2.1 |
| Also used | ONNX Runtime 1.31.1 |
| Files | 10: two text PDFs, two synthetic scans, two table PDFs, two diagrams, two Markdown notes |
| Questions | 10, with expected file, page and evidence, committed before any parser ran on them |
| Search | `digup search <question> --json -n 10`, one `--index` folder per stage |
| Parsing | `--ocr-backend` set on each call, `--dpi 250`, one text and one JSON file per page |
| Isolation | Each parse, index and search call under `sandbox-exec` with `(deny network*)`, after a probe showed the sandbox blocks the network |
| Engine check | `table model` in the log if and only if the engine is `ocria-nano` |

Stages: DigUp alone, then each engine on the missed file. Engine stages index the originals and the derived pages together and ask all ten questions again.

Public sources: RFC 9293 (a01), arXiv 2106.09685, the LoRA paper (a02), 1706.03762 (a05) and 1810.04805 (a06). The scans (a03, a04) are pages 2 to 3 and 7 to 8 of arXiv 1412.6980, rendered at 150 dpi, rotated up to 0.7 degrees, blurred, noised and saved as images. Files a07 to a10 come from my own projects.

## Findings

| Question | File | Expected | Baseline | Tesseract | OCRia-nano |
| --- | --- | --- | --- | --- | --- |
| q01 | a01 | p33 | 1 | 1 | 1 |
| q02 | a02 | p6 | none | none | none |
| q03 | a03 | p1 | 1 | 1 | 1 |
| q04 | a04 | p2 | 2 | 2 | 2 |
| q05 | a05 | p8 | 1 | 1 | 1 |
| q06 | a06 | p6 | 1 | 1 | 1 |
| q07 | a07 | file | 3 | 3 | 3 |
| q08 | a08 | file | 1 | 1 | 1 |
| q09 | a09 | file | 1 | 1 | 1 |
| q10 | a10 | file | 1 | 1 | 1 |

Values are ranks. "none" means the page was not in the returned results (at most ten). DigUp reports no page for Markdown or images, so the file counts. The adoption bar was a gain on at least 3 questions and no loss. The gain was 0.

| Stage | Parse, 26 pages | Derived output | Index size | Index time |
| --- | --- | --- | --- | --- |
| Baseline | n/a | 0 | 1.90 MB | 41.6 s |
| Tesseract | 4.1 s | 1.06 MB | 2.29 MB | 54.0 s |
| OCRia-nano | 6.3 s | 1.08 MB | 2.36 MB | 56.2 s |

Search took 0.41 to 0.52 s per question. Parse times are short because the paper has a text layer, and OCR ran only on embedded images. Each time is one run.

## Review of a02, page 6

Scope: two rows of Table 2 and their structure, one page of 26, reviewed by Claude. No person reviewed it.

| Row on the page | Values, MNLI to STS-B, then Avg. |
| --- | --- |
| DeBXXL (FT)* | 1500.0M parameters; 91.8 97.2 92.0 72.0 96.0 92.7 93.9 92.9, 91.1 |
| DeBXXL (LoRA) | 4.7M parameters; 91.9 96.9 92.6 72.4 96.0 92.9 94.9 93.0, 91.3 |

| Output | Observed | Verdict |
| --- | --- | --- |
| Tesseract | Parts of both rows share one line. The rest of each row sits lower, apart from the headers. The last three LoRA values are 16 lines down | Fail: values detached from headers |
| OCRia-nano | Both names in one cell, LoRA values with no name. FT row prints 96.0 before 72.0 (CoLA and QNLI swapped). Avg. and STS-B change places, with their values | Fail: row label detached, two values out of order |

A later keyword query, written after the results, ranked the original page 6 first in both engine indexes. It is not evidence for the v1 result.

## Deviations from the frozen protocol

1. Evidence was never scored: only rank was scored.
2. No person checked any page.
3. All pages were indexed before the review.
4. The 600 s limit applied per parser call. The 100 MB limit was not enforced.
5. The first baseline used a wrong scorer for Markdown and images (three false misses). It was fixed and rerun. Its ledger rows remain, marked superseded.

The public copy's `docs/deviations.md` has the full list. Its ledger keeps commit hashes from the private repository, so those hashes cannot be checked there.

## Vendor figures

From the LiteParse README, CPU runs. I did not re-run them, and they use other documents and metrics.

| Benchmark | Tesseract | OCRia-nano |
| --- | --- | --- |
| ParseBench-2 | 48.7 | 59.2 |
| OmniParseBench | 42.3 | 74.8 |
| olmOCR-bench | 45.7 | 60.9 |
| BHL character error rate (lower is better) | 0.275 | 0.048 |
| Pages per second | 14.2 | 27.8 |

## License

OCRia-nano weights use a modified OpenRAIL-M license, separate from LiteParse's Apache 2.0. It counts evaluation and published benchmarks as research use and allows personal use. It restricts commercial use above 2 million US dollars of revenue or funding, and use in competing document-parsing services outside research. This is my reading, not legal advice.

## Follow-up

Run a version 2 only with a real scan that DigUp misses. Freeze new questions, score evidence in code, and have a person review pages before indexing.

## Second test: code search

*Added 2026-11-29. Separate from the parsing test above. No OCR is involved.*

**Question:** does DigUp's code search put the expected lines in its top three more often than a keyword search? **Answer under the frozen rule:** yes on behaviour questions in this one repository, by the minimum margin (3 of 9 against 0 of 9).

| Item | Value |
| --- | --- |
| Corpus | [geo-agent-bench](https://github.com/Sakethv7/geo-agent-bench) at `5382e9e`, a clean clone |
| DigUp | 0.6.1, `index --code`, then `search "code: <question>" --json -n 10`, network blocked by sandbox |
| Keyword search | Case-insensitive substring match over DigUp's own line stretches, after removing stop words. Ranked by distinct words, then total matches |
| Questions | 15 written by Claude from the README before it read source files. One dropped before the freeze (no answer in the code). Left: 9 behaviour, 5 name |
| Expected lines | Written by Claude. Several accepted ranges where the code had several. No person checked them |
| Hit | A result in an accepted file that shares at least one line with an accepted range |
| Rule | A gap of 3 or more in top-three line hits on behaviour questions |
| Runs | One, no retry, 42 result rows |

| Type | Method | Lines, top 1 | Lines, top 3 | File, top 3 |
| --- | --- | --- | --- | --- |
| behaviour | DigUp | 0/9 | 3/9 | 3/9 |
| behaviour | keyword | 0/9 | 0/9 | 0/9 |
| name | DigUp | 3/5 | 3/5 | 4/5 |
| name | keyword | 1/5 | 1/5 | 3/5 |

A run with DigUp's relevance cutoff lowered (`--zgate -100`) gave the same top-1 and top-3 counts. Mean search time was about 0.9 s for DigUp and 0.01 s for keyword search. The two are not comparable, because DigUp starts a process per query and the keyword search runs inside the script.

**Added after the run, outside the rule:** behaviour line hits in the top ten were 7/9 for DigUp and 1/9 for keyword search. Markdown and HTML files filled 21 of 27 behaviour top-three places for DigUp and 24 for keyword search, and only source ranges were accepted.

**Limits:** one author for questions, answers, baseline and scorer. A gap of 3 on 9 questions is not statistical proof. Accepted ranges may be incomplete. One DigUp hit overlaps only the start of its accepted range. Neither method was restricted to source files. The README, which the questions came from, was in the index. The results do not show an advantage over VS Code search or any effect on daily work.

**Deviation:** before the freeze commit, the file holding the question fingerprint still named the question file that by then held the expected lines. The fingerprint matched the saved original. Only that filename was corrected.
