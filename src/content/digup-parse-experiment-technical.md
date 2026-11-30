# Search evaluation: DigUp file search, local OCR and code search

## Question and answer

**Question:** for files that DigUp (a Mac app that searches files by meaning) misses, does adding LiteParse text change the rank of the expected page? LiteParse is an open-source parser from LlamaIndex. It was run with Tesseract (open-source OCR, text from images) and with OCRia-nano (a small LlamaIndex model).

**Answer:** no, for the one miss (n=1). Decision: do not add this step for text-based PDFs with dense tables. Scans are untested as a failure case.

**Roles:** Claude, an AI coding assistant, wrote the questions and expected pages from the files, wrote the scripts, ran the stages and did the only page review. I approved the frozen set.

DigUp is another developer's app. Code, results and corrections are in a trimmed public copy: [github.com/Sakethv7/DigUP-OCRn-io](https://github.com/Sakethv7/DigUP-OCRn-io). Four private test files and the raw search results are left out, so it cannot re-run the whole test. It also holds the code search test described at the end, with its saved results and a script that recounts the scores, and the later checks dated 2026-11-30.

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

Stages: DigUp alone, then each engine on the missed file. Engine stages index the originals and the derived pages together and ask all ten questions again. A derived page counts as a hit for its source file and page. The two synthetic scans passed the baseline, so neither engine parsed them.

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

Values are ranks. "none" means the page was not in the returned results (at most ten, and DigUp can return fewer). DigUp reports no page for Markdown or images, so the file counts. The adoption bar was a gain on at least 3 questions and no loss. The gain was 0.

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

A later keyword query, written after the results, ranked the original page 6 first in both engine indexes. It is not evidence for the frozen test.

## Later checks on a02, 2026-11-30

Run by Claude after the results. They are diagnostic and change no score. Frozen q02 text, copies of the three saved indexes, network blocked by sandbox. `--zgate` sets how far a meaning match must stand out (default 2.0).

| Setting or measure | Baseline | Tesseract | OCRia-nano |
| --- | --- | --- | --- |
| `-n 10`, default: results | 5 | 10 | 10 |
| `-n 10` list matches the original run (files and pages) | yes | yes | yes |
| `-n 60`, default: results | 5 | 12 | 12 |
| `-n 60 --zgate -100`: results | 10 | 38 | 36 |
| Original PDF at default: rank, listed page | 1, p20 | 1, p7 | 1, p7 |
| Original PDF at -100: rank, listed page | 1, p20 | 1, p20 | 1, p20 |
| Derived page 6 file, rank at default | n/a | not listed | not listed |
| Derived page 6 file, rank at -100 | n/a | 12 | 11 |

The default cutoff hid the derived page 6 file in both engine runs. With it lowered, the file ranked outside the top ten, so no frozen score would change. A first attempt passed `--zgate -100` as one shell argument, which DigUp did not apply. The `-n 60` control exposed this.

No file appears twice in any of 68 saved DigUp result lists from the parsing and code tests. I infer one result per file. I did not confirm it from documentation or source. The listed page for the original PDF changed with the cutoff, so I do not know the rule that picks it.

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
| Rule | A gap of 3 or more in top-three line hits on behaviour questions. The margin was a judgment call |
| Runs | One, no retry, 42 result rows |

| Type | Method | Lines, top 1 | Lines, top 3 | File, top 3 |
| --- | --- | --- | --- | --- |
| behaviour | DigUp | 0/9 | 3/9 | 3/9 |
| behaviour | keyword | 0/9 | 0/9 | 0/9 |
| name | DigUp | 3/5 | 3/5 | 4/5 |
| name | keyword | 1/5 | 1/5 | 3/5 |

**Rank of the first correct lines, by question** (frozen run; "none" means not in the returned results):

| Question | Type | DigUp | Keyword |
| --- | --- | --- | --- |
| Where do we check whether a request signature is genuine? | behaviour | 4 | none |
| Where do we decide whether to block access to a protected page? | behaviour | 2 | none |
| Where do we record each incoming request on the website? | behaviour | 6 | none |
| Where do we check whether the agent's answer is correct? | behaviour | 8 | none |
| Where do we compare what the agent said it did with what the website saw? | behaviour | none | none |
| Where do we choose which version of the website a visitor gets? | behaviour | 2 | none |
| Where do we stop a benchmark run from spending too much? | behaviour | none | 10 |
| Where do we work out whether a visitor really is the crawler it says it is? | behaviour | 3 | none |
| Where do we put hidden instructions in front of an agent to test if it obeys them? | behaviour | 10 | none |
| Where is llms.txt generated and served? | name | 1 | none |
| Where is identity_reference.json loaded? | name | 1 | 9 |
| Where is identity_match set to unchecked? | name | 6 | 7 |
| Where is the default-variant option of geobench serve defined? | name | 1 | 1 |
| Where is tasks_large.yaml used? | name | none | 9 |

A run with DigUp's relevance cutoff lowered (`--zgate -100`) gave the same top-1 and top-3 counts. Mean search time was about 0.9 s for DigUp and 0.01 s for keyword search. The two are not comparable, because DigUp starts a process per query and the keyword search runs inside the script.

**Added after the run, outside the rule (2026-11-30):** saved DigUp lists name each file once. The keyword lists could repeat a file. The frozen keyword code was rerun, its top ten matched the saved lists, and then only the best stretch per file was kept.

| Line hits | DigUp | Keyword, frozen | Keyword, one per file |
| --- | --- | --- | --- |
| behaviour, top 1 | 0/9 | 0/9 | 0/9 |
| behaviour, top 3 | 3/9 | 0/9 | 0/9 |
| behaviour, top 10 | 7/9 | 1/9 | 4/9 |
| name, top 1 | 3/5 | 1/5 | 1/5 |
| name, top 3 | 3/5 | 1/5 | 1/5 |

For name questions, keyword top-10 line hits rose from 4/5 to 5/5. The frozen verdict stands. Most of the earlier top-ten gap should not be read as a ranking difference alone.

In the frozen lists, Markdown and HTML files filled 21 of 27 behaviour top-three places for DigUp and 24 for keyword search, and only source ranges were accepted.

**Limits:** one author for questions, answers, baseline and scorer. A gap of 3 on 9 questions is not statistical proof. Accepted ranges may be incomplete. One DigUp hit overlaps only the start of its accepted range.

Neither method was restricted to source files. The README, which the questions came from, was in the index. The results do not show an advantage over VS Code search or any effect on daily work.

**Deviation:** before the freeze commit, the file holding the question fingerprint still named the question file that by then held the expected lines. The fingerprint matched the saved original. Only that filename was corrected.
