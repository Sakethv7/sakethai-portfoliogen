# Write-up cleanup plan (2026-11-30)

I compared sentences across the notes by their shared words. For the DigUp note, I compared only its public view. I then chose the items below from that list and from my earlier reading. A word match cannot find two passages that say the same thing in different words, so this list may miss some.

## Already done

| Note | Change |
| --- | --- |
| RAG safety | Merged the repeated "before and now" and "helps in three ways" passages. Added why I used a decision model |
| All notes | One opening style: title line, then plain text. No byline lines or summary boxes. Long paragraphs split |

## Proposed steps

**Status, 2026-11-30:** you approved all changes. Steps 1 to 7, 11 and 12 are applied. Steps 8 to 10 are "Keep", so nothing changed for them. In step 3, finding 7 already held the host token advice.

| # | Where | What repeats | Action | Steps | Risk |
| --- | --- | --- | --- | --- | --- |
| 1 | 8 GEO notes, `*Related:*` footer | The site already adds "Next in this series" at the end of each note | Remove | Delete the last `*Related:*` line in each. Keep a link inside the text where a note needs another one | Readers lose some direct jumps |
| 2 | Phase B and C, "Phase C" section | It summarizes the sign-in note and the signatures note | Modify | Keep one sentence per result and the two links. Move "identity and permission are separate checks" to the sign-in note only | The Phase C title no longer has much text under it |
| 3 | GEO overview, "What I would tell an engineer" | Its points repeat the seven findings above it | Remove | Delete the section. Move the host token advice into finding 7 | `tests/work-page.test.mjs` checks the findings heading, not this section. Run tests |
| 4 | GEO overview, "What it does not show" | The cloaking and sample size limits are word for word in Phase E | Modify | Keep one line each and link to Phase E | None found |
| 5 | Lekhni design, "Ollama or MLX" section | The runtime note covers it | Modify | Cut to two sentences: the decision and the link | None found |
| 6 | Qwen note, "bug in my app" paragraph | The timeouts note tells the same story | Modify | Keep one sentence and the link | None found |
| 7 | Case study, section 5 on storage | The NoSQL note explains it in full | Modify | Keep the system's own choice in 2 or 3 sentences, then link | This page shows your data engineering work. Keep the DynamoDB and pipeline facts |
| 8 | Case study, "Results" and opening paragraph | The 10 point and 3 to 5% results appear twice | Keep | A reader who skims needs them in the opening | None |
| 9 | Calibrate and ground-truth notes | The same introduction of Hamel Husain | Keep | Each note must introduce a person at first mention | None |
| 10 | GEO overview and phase notes | Headline figures appear in both | Keep | The overview is the summary page. When a figure changes, search all GEO notes for it | Figures can drift, as finding 4 did |
| 11 | SEO note and AI web traffic note | Two companion links in the SEO note | Modify | Keep the one near the end | None |
| 12 | Interceptor note | "No product or standard uses the name" appears twice | Modify | Keep the one in the limits section, and shorten the first | None |

## Not recommended for removal

I do not suggest removing a whole note. The mixed-language, NoSQL and personal assistant notes show less tested work than others. To make them stronger, add one real test to each, or leave them out of the pinned and featured spots.

## How to apply a step

1. Edit the note.
2. Search the other notes for links to any heading you removed.
3. Run `npm run build` and `npm test`.
4. Read the page in the local preview.
