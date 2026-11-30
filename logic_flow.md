# Portfolio Logic Flow

## Visitor flow

```text
Visitor arrives
    │
    ├── understands role and thesis
    │
    ├── chooses strongest evidence
    │      ├── production system
    │      ├── independent system
    │      └── industrial / compute direction
    │
    ├── checks recent public output
    │      ├── writing
    │      ├── research
    │      └── notes
    │
    ├── scans experience preview
    │      ├── opens complete chronology
    │      └── downloads recruiter resume
    └── reaches the contact section
           ├── reads the address
           ├── copies the address
           ├── opens a mail client
           └── opens GitHub or LinkedIn
```

## Contact flow

The controlling property is that no step depends on the one before it. A visitor who reads the section and does nothing else still leaves with the address.

```text
Contact section renders
        │
        ├── address is on screen as text ──────────── terminal success
        │
        ├── visitor clicks the address
        │        └── mailto: handed to the OS
        │                 ├── handler registered ──> compose window
        │                 └── no handler ─────────> nothing happens,
        │                                            address still on screen
        │
        └── visitor clicks copy
                 ├── clipboard write resolves ─────> confirm for ~2s, then reset
                 └── clipboard write rejects ─────> report the failure,
                                                     address still on screen
```

*The `mailto:` and the clipboard are both allowed to fail. The visible address is what makes that acceptable.*

Rules:

1. The address is never hidden behind a click, a hover, or an obfuscation scheme.
2. The copy control reports its result. A silent copy is indistinguishable from a failed one.
3. Copy confirmation is transient state that resets on a timer; leaving a component unmounted mid-timer must not warn.
4. The clipboard write can reject — denied permission, insecure context — and that rejection is surfaced, not swallowed.
5. The section is reachable by keyboard in reading order, and the copy control is a real button with an accessible name.

## Not-found flow

```text
Unknown hash route
        │
        ├── log the attempted path
        ├── render inside PortfolioShell
        │        └── site navigation stays available
        └── offer router navigation home
                 └── never a raw href="/", which
                     leaves the project subpath
```

Rules:

1. The page inherits the site's dark palette. A light-background page inside a dark site reads as a crash, not as a 404.
2. Recovery uses `Link`, so it resolves under the deployed base path.
3. The shell stays rendered, so a visitor who lands here from a stale link can reach any section without going back.

## Homepage selection logic

1. Load all content from the local registries.
2. Select work records with `featured: true`.
3. Enforce a maximum of three featured work records.
4. Combine public writing, research, and notes.
5. Sort by `publishedAt` descending and show the latest three.
6. Sort activity records by `date` descending and show the latest five.
7. Render an honest empty state when no research artifact exists; do not manufacture placeholders that look published.

## Detail-page flow

> **Shipped 2026-09-23 (ADR-023).** The first version ships steps 1–4 and 6. Step 5, related artifacts, waits until there are enough pages to relate.

1. Read the route collection (`work` or `writing`) and the `:slug` from the URL.
2. Find the matching record in `portfolio.ts`. For `work`, the record must have a `caseStudy` file. For `writing`, its status must be `Published` in production builds. In `vite dev`, planned posts are reachable too, so drafts can be previewed before they go live.
3. Render title, kind, date, summary, and evidence links from the record.
4. Load the Markdown body for that slug (its own chunk), convert it with `marked`, and render it inside the article layout. While it loads, show the header with an empty body, not a spinner, so the page doesn't jump.
5. Show related artifacts sharing tags or project identifiers. *(Deferred.)*
6. Return the real not-found page when no record matches, the record fails step 2, or the Markdown file is missing. A missing file is a build mistake, so it also logs a console error in development.

State for one visit:

```text
route matched ──► record found? ──no──► NotFound
                      │ yes
                      ▼
              header rendered, body empty
                      │ Markdown chunk loads
                      ├── ok ─────► body rendered
                      └── fails ──► NotFound (dev: console.error)
```

*Caption: the only failure a visitor can see is the not-found page. There is no half-rendered article state.*

## Experience flow

```text
Open Experience
      │
      ├── load validated records
      ├── sort by start date descending
      ├── render semantic role cards
      └── connect cards as a neural path
                │
                ├── motion allowed → signal activates nodes in order
                └── reduced motion → static connected nodes

Recruiter may then
      ├── open/download resume
      ├── open LinkedIn
      └── inspect selected work evidence
```

Rules:

1. Present precedes past roles.
2. Employment type is visible so contract, full-time, and part-time work are not conflated.
3. The animation never hides content or controls reading order.
4. No internship is published until its title, organization, dates, and source evidence are supplied or found in an approved artifact.

## Publishing flow

```text
Create artifact
    │
    ├── classify it honestly
    │      ├── note
    │      ├── writing
    │      ├── research / reproduction
    │      └── paper
    │
    ├── add metadata record
    ├── add body / evidence links
    ├── validate required fields and unique slug
    ├── preview desktop and mobile
    └── publish site
```

Concrete steps for a post, once ADR-023 ships:

1. Write `src/content/<slug>.md`.
2. Add a `publications` record with `slug`, `date`, `summary`, and status `Planned` while drafting.
3. Preview it locally at `/#/writing/<slug>`; planned posts are reachable in development only.
4. Flip status to `Published` and push to main. The Writing tab reappears in the nav automatically, because the nav shows it only when a published post exists.
5. Share the canonical URL in a LinkedIn post (ADR-024).

## Activity ingestion flow

### Initial manual flow

1. Finish a meaningful public artifact or milestone.
2. Add an activity record with a date, category, plain-language change, and evidence URL.
3. Validate that the event is not merely a commit-count signal.
4. Publish it in chronological order.

### Possible later GitHub-assisted flow

1. Fetch releases or explicitly labeled repository events at build time.
2. Normalize them into draft activity records.
3. Require human selection and copy editing.
4. Publish only approved records.

## Content replacement rule

When adding something to the homepage:

1. Identify which existing item it replaces or deepens.
2. If it is not stronger or more current, keep it on its collection/detail page.
3. Never expand the homepage simply because another credential or project exists.

## Visual upgrade flows (proposed 2026-09-22)

### Bento layout resolution

Layout is decided entirely by CSS at each breakpoint. No JavaScript measures anything, so there is no layout shift after hydration.

```text
Viewport width
      │
      ├── ≥ 1024px ──> 4-col grid, named areas place tiles (see architecture.md)
      ├── 640–1023px ─> 2-col grid, identity + flagship span both columns
      └── < 640px ───> 1-col flow, tiles in DOM order
                             │
                             └── DOM order == reading order == tab order
                                 (identity → now → metric → flagship → wiki
                                  → roastrank → thesis → experience → résumé)
```

*Visual placement changes by breakpoint; reading order never does.*

Rules:

1. No tile is hidden at any breakpoint. If something doesn't fit on mobile, it wasn't needed on desktop either.
2. Tile row height is a token (`--tile-row`), not content-driven, on desktop only. Below 1024px, rows size to content, so long copy never clips.
3. Tile content comes from `src/data/*`. A tile whose record is missing renders nothing. It never shows a placeholder.

### Motion lifecycle

```text
Page load
   │
   ├── prefers-reduced-motion: reduce ?
   │        └── yes ──> all elements render in final state; stop
   │
   ├── Hero stagger (CSS only, runs once)
   │        eyebrow (0ms) → h1 (60) → thesis (120) → CTAs (180) → tiles (240 + 40·i)
   │        each: opacity 0→1, translateY 12px→0, 480ms, ease-out
   │
   ├── Scroll reveal (below-fold sections)
   │        @supports (animation-timeline: view()) ?
   │           ├── yes ──> fade/rise tied to scroll position, entry 0%–cover 25%
   │           └── no ───> visible immediately (no JS fallback, by design)
   │
   └── Pointer enters bento grid  [@media (hover: hover) only]
            │
            ├── pointermove (delegated, one listener on grid)
            │      └── find closest [data-tile] → set --mx, --my on it
            ├── CSS paints radial-gradient at (--mx, --my) on ::before
            └── pointerleave ──> ::before opacity → 0 (200ms)
```

*Every branch ends with all content visible. Motion only decides how it arrives.*

Rules:

1. No content starts invisible without a guaranteed path to visible. The hero stagger uses `animation-fill-mode: both` with a finite duration. Scroll reveal exists only inside `@supports`, so unsupported browsers never see the hidden starting state.
2. Only `opacity` and `transform` animate, except the spotlight gradient (see ADR-019).
3. No animation loops forever except the NOW tile's live dot, which animates only `opacity`/`transform`.
4. Programmatic scrolling (the hero's Contact link) reads `prefers-reduced-motion` and uses `behavior: 'auto'` when set. This fixes the current bug, where `'smooth'` is hardcoded.
5. Hover effects never move text. Borders, glows, and icons may move; paragraphs may not.

### Focus flow

```text
Keyboard user presses Tab
      │
      └── :focus-visible element
             ├── 2px outline, --accent color, 3px offset
             └── if inside a bento tile ──> tile gets :focus-within border state
                                             (same visual as hover, minus spotlight)
```

Rule: every hover affordance has a focus equivalent, except the pointer-positional spotlight, which has no keyboard meaning.

### Upgrade delivery sequence

```text
Phase 0  cleanup      remove providers, dead modules, unused font  → verify: budget table, all routes render
Phase 1  tokens       tokens.css, index.css onto tokens            → verify: visual diff per route, no overflow at 375/768/1280
Phase 2  bento        site.ts, BentoTile, BentoHero, Index         → verify: DOM order, tab order, 3 breakpoints, a11y tree
Phase 3  motion       stagger, reveal, spotlight, focus, fixes     → verify: reduced-motion emulation, Performance panel shows no paint loops
```

Each phase is one commit, reviewable and revertible on its own.

## Plain-language layer flows (proposed 2026-10-05)

### Visual Level

```mermaid
flowchart TD
    A[Add plain sentence to the item record] --> B{Does the type check pass?}
    B -- no --> A
    B -- yes --> C[Page reads the record]
    C --> D[Render plain sentence in large type]
    D --> E[Render For engineers block: summary and tags]
    E --> F[Run STE lint on new copy]
    F --> G{Pass the 10-second test with 3 readers?}
    G -- no --> A
    G -- yes --> H[Ship]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef changed fill:#fff3cd,stroke:#8a6d00,color:#111
    class A,B,F,G new
    class D,E changed
```

*Caption: green is new (the required field, the lint, the human test). Amber is changed (rendering order). Both failure paths loop back to the copy, because every failure here is a wording problem.*

### Render flow for one card, row, or header

1. The page selects its records (featured items, all work items, published notes, or one article).
2. For each record, render the `plain` field as the main paragraph.
3. Render a small "For engineers" label.
4. Under it, render the existing `summary`. Cards and rows also render `tags` here.
5. Render the existing links (repository, demo, case study) unchanged.

An article header follows the same order, then the Markdown body loads as before (see Detail-page flow).

### Failure behavior

| Failure | What happens | Who notices |
|---|---|---|
| Item has no `plain` | The type check fails. The build fails. Nothing ships. | The author, at build time |
| `plain` is empty string | Type check passes. The card shows an empty paragraph. | The author, in review. The validation rule in `api.md` lists it. |
| `plain` is over 25 words | Nothing automatic. `ste-lint` and review flag it. | Reviewer |
| `plain` and `summary` disagree | Nothing automatic. | Reviewer, in the same edit, since both live in one record |
| Hero test fails | Rewrite the hero and featured sentences. Test again with 3 new people. | The tester |

There are no retries and no runtime states. The site is static. Every failure is caught at build time or in review.

### State transitions

None at runtime. The change adds no client state. The only sequence is the authoring loop in the chart above.

### Delivery order

```text
1  api.md types + data      add plain to both types; write 37 sentences   → verify: tsc passes
2  UI                       cards, rows, article header, hero, meta tags   → verify: all 6 routes render, no overflow at 375/768/1280
3  case study intro         "In one paragraph" quote                       → verify: no internal names, no unconfirmed numbers
4  acceptance               ste-lint, then the 10-second test              → verify: 2 of 3 pass
```

Each step is one commit.

## Proposed evidence and conversion flow

```text
Homepage visitor
  -> reads systems thesis
  -> opens one of three distinct public systems
       -> sees scope, technical focus, and evidence status
  -> opens Experience for enterprise work
       -> reads a bounded system diagram and role evidence
  -> chooses résumé, GitHub, LinkedIn, or email
```

Rules: cards lead with a real system constraint and user outcome; diagrams explain actual data or control flow; enterprise content distinguishes confirmed work from generalized explanation; and the next visitor action is visible without inference.

## Hero proof cards and primary action flows (proposed 2026-10-27)

### Visual Level

```mermaid
flowchart TD
    A[Module load: build proof cards] --> B{Source record found?}
    B -- no --> C[Drop card. Warn in dev only]
    B -- yes --> D[Add card to the list]
    C --> E[Hero renders 0 to 3 cards]
    D --> E
    E --> F{Reader clicks what?}
    F -- a card --> G[Open the evidence route or demo]
    F -- View résumé --> K[Open the résumé page]
    F -- Get in touch --> H{Reduced motion set?}
    H -- yes --> I[Jump to contact]
    H -- no --> J[Scroll smoothly to contact]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef changed fill:#fff3cd,stroke:#8a6d00,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class A,B,D,E,G new
    class H,I,J,K changed
    class C fail
```

*Caption: green is new (card build and render). Amber is changed (the contact scroll now checks reduced motion). Red is the only failure path: a missing record drops its card.*

### Card build flow

The build runs once, when the `proof.ts` module loads. All input is static data in the bundle, so there is nothing to wait for.

1. Find the experience record whose `caseStudy.slug` is `enterprise-ai-quality`. If it exists, make card 1 with a link to `/experience/enterprise-ai-quality`.
2. Filter `publications` to status `Published`. If the count is 1 or more, make card 2. Its claim uses the count. Its evidence line uses the title of the newest note by `date`.
3. Find the work record with slug `sakethwiki`. If it has a `github` URL, make card 3 with that URL as an external link and the screenshot path as its image.
4. Export the cards in that order. The list holds 0 to 3 cards.

A step that finds no record makes no card. In development, it calls `console.warn` with the missing slug. In production, it stays silent, because the page is still correct without the card.

### Render flow

1. The hero renders the eyebrow, `h1`, and thesis as today.
2. It renders the filled "Get in touch" button, the outlined "View résumé" button, and the plain GitHub link.
3. If the card list is empty, it renders nothing more. The hero falls back to one column.
4. Otherwise it renders a `ul` with one `li` per card. Each card is one link. Card 3 also renders its screenshot above the claim.

### Hero action flows

"View résumé" is a router `Link` to `/resume`. It needs no handler. "Get in touch" works as follows.


1. The reader clicks "Get in touch".
2. The handler stops the default hash navigation. Under `HashRouter` a bare `#contact` would be read as a route.
3. The handler reads `matchMedia('(prefers-reduced-motion: reduce)')`.
4. It calls `scrollIntoView` on `#contact` with `behavior: 'auto'` if that matches, else `'smooth'`.
5. The contact section takes over. Its own flow (see *Contact flow* above) keeps the email visible if `mailto:` or the clipboard fails.

### Failure behavior

| Failure | What happens | Who notices |
|---|---|---|
| Source record renamed or removed | That card is dropped. The other cards render. | The author, through the dev console warning |
| No Published notes | Card 2 is dropped | Nobody needs to. This is correct behavior. |
| SakethWiki screenshot fails to load | The card still renders. The image box keeps its size and shows the `alt` text. | The author, in the network panel at review |
| SakethWiki repository URL changes | The card links to a GitHub 404 | The link checker in *Verification* |
| The 140,000 figure changes on the résumé | Nothing automatic. Card 1 keeps the old figure. | The author, when the résumé changes (same manual sync as ADR-022) |
| `#contact` is missing from the page | `scrollIntoView` is not called. The click does nothing. | Review. The contact section is part of the home page by design (ADR-012). |
| A reader fails the 10-second proof question | Rewrite the card claims. Test with 3 new people. | The tester |

There are no retries and no loading states. Every failure is caught at build time, in review, or in the human test.

### State transitions

None. The cards are computed once from static data. The primary action keeps no state. It only scrolls.

### Delivery order

```text
1  data        src/data/proof.ts, types, screenshot    → verify: tsc passes; 3 cards with current data; image ≤ 100 kB
2  hero        Index.tsx markup, two named actions     → verify: one filled + one outlined button; DOM order = reading order
3  styles      index.css grid and card styles          → verify: no overflow at 375 / 768 / 1280; first viewport at 1280×800 shows all 3 cards
4  motion fix  reduced-motion check on the scroll      → verify: emulate reduce; scroll jumps
5  acceptance  STE lint, then the 10-second test       → verify: 2 of 3 name a proven fact
```

Each step is one commit.

---

## Writing page merge (ADR-034, proposed 2026-11-05)

### Visual Level

```mermaid
flowchart TD
    A[Open Writing] --> B[Read the kind from the address]
    B --> C{Is the kind known?}
    C -- no --> D[Treat the value as All]
    C -- yes --> E[Keep only notes of that kind]
    D --> F[Group one project's notes as a series]
    E --> F
    F --> G{Is any note left?}
    G -- no --> H[Show Nothing published yet]
    G -- yes --> I[List the cards, newest first]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,C,E,F new
    class D,H fail
```

*Caption: green is new. Red is a failure path. The full picture, with the redirect and today's steps, is in [adr-034-writing-one-page.html](docs/visuals/adr-034-writing-one-page.html).*

### Render path

1. Take published notes. In `vite dev`, planned notes also show, as today.
2. Read `kind` from the query string.
3. If the value is not one of the four kinds, treat it as All.
4. Keep notes of that kind. Keep all notes for All.
5. Group notes that share a `series`. Order chapters by the project's `notes` list. Drop a series card whose chapters were all filtered out.
6. Sort entries by newest date. A series uses its newest chapter date.
7. Draw the chip row, then the cards. The active chip has `aria-current="true"`.

### Failure behavior

| Event | Result | Who notices |
|---|---|---|
| `?kind=` holds an unknown value | Show All. The chip row marks All. | Nobody needs to. |
| A kind has no published notes | Hide that chip. If all are hidden, show the empty state. | Nobody needs to. |
| A reader opens `/research` | Redirect to `/writing?kind=research` with `replace`, so Back does not loop. | Nobody needs to. |
| A reader opens `/research/<x>` | No such route. It shows Not Found, as today. | The link check |
| A planned note has a `series` | It shows only in `vite dev` | The author |

There are no retries and no loading states. The data is static.

### State transitions

The chip is the only state. It lives in the address, not in React state. A click changes the query string with `replace: false`, so Back returns to the previous chip. Reload keeps the chip.

---

## Trim home and Work (ADR-035 to 037, proposed 2026-11-05)

### Visual Level

```mermaid
flowchart TD
    A[Build home] --> B[Make 3 proof cards]
    B --> C[Filter out benchmark releases]
    C --> D{Is any release left?}
    D -- no --> E[Hide the section]
    D -- yes --> F[Show up to 4]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,C,D,F new
    class E fail
```

*Caption: green is new. Red is the failure path. The full picture, with the Work page, is in [adr-035-trim-home-and-work.html](docs/visuals/adr-035-trim-home-and-work.html).*

### Home render path

1. Render the systems-engineer eyebrow, then the recruiter-facing data-science and stack line.
2. Make a card from each proof record: production, research, app. Drop a card whose source record is missing, and warn in dev.
3. Render the first three résumé experiences. If the current experience has a case study, reuse its `plain` evidence below the company; otherwise show no evidence line.
4. Take `activity` entries whose `series` is not `'GEO agent benchmark'`.
5. Sort by newest date and keep 4 under “Outside this research / Other work shipped.”
6. If none remain, do not draw the section.

### Home Research selection

1. Select the published e-means reproduction note, followed by the two newest
   featured GEO-agent-bench chapters.
2. Render each note from its `publications` record, so its title, plain-language
   result and date have one source.
3. Link the section to the Research filter on Writing. Keep GEO's project
   overview as a separate link; do not describe the e-means study as part of
   the GEO series.
4. If a selected slug is absent or not published, omit that card rather than
   manufacture a placeholder.

### Work render path

1. Draw the header text. It holds no counts.
2. For Flagship systems and Developer tools, draw an open section.
3. For Experiments & learning and Creative builds, draw a `<details>` element, closed. The summary shows the name and the project count.

### Failure behavior

| Event | Result | Who notices |
|---|---|---|
| A new activity entry has no `series` | It shows on home if it is among the 4 newest | Nobody needs to. This is correct. |
| A new benchmark entry has no `series` | It shows on home and repeats the Research block | The author, at review |
| Find-in-page does not open a folded group | The match is hidden | The author, in the browser test |
| All non-benchmark entries are removed | The section is hidden | Nobody needs to |

There are no retries and no loading states. The data is static.

## Article reading aids and diagrams (ADR-042 to 046, proposed 2026-11-17)

### Visual Level

```mermaid
flowchart TD
    A[Reader opens a note] --> B[Load the Markdown file]
    B --> C{File found?}
    C -- no --> D[Show the Not found page]
    C -- yes --> E[Parse once: ids, headings, minutes]
    E --> F{3 or more headings?}
    F -- yes --> G[Show the contents list]
    F -- no --> H[Skip the contents list]
    G --> I{Address names a heading?}
    H --> I
    I -- yes --> J[Scroll to that heading]
    I -- no --> K[Stay at the top]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class E,F,G,H,I,J new
    class D,K fail
```

*Caption: green is new. Red is a failure or empty path. The full picture is in [adr-042-046-article-reading-aids.html](docs/visuals/adr-042-046-article-reading-aids.html).*

### Article render path

1. `Article` finds the record for the route, as today. No record gives NotFound.
2. `loadBody(slug)` returns Markdown or `null`. `null` gives NotFound, as today.
3. `prepareArticle(markdown, basePath)` drops a leading `# Title` line, then parses once. It returns `html`, `headings` and `minutes`.
4. The header shows the eyebrow, the `minutes` label, the title, the plain sentence and the technical focus line. On a phone, the focus line sits inside a `<details>` element. It starts closed.
5. If `headings` has 3 or more `h2` entries, draw `ArticleContents`. Otherwise draw none.
6. After the HTML is set, read the `section` query value. If a heading has that id, call `scrollIntoView`. If not, stay at the top and show no error.
7. On a notes page, draw `EndLinks`. If there is no other published note, draw nothing.

### Section links

A click on a contents entry or a heading anchor goes to `#/<route>?section=<id>`. The route does not change, so `ScrollToTop` does not run. The `section` value changes, so the scroll effect runs again. A link pasted into a new tab loads the page, then scrolls once the body is set.

### End links

1. If the note has a `series`, take the series order from the project's `notes` list in `portfolio.ts`.
2. Show the next chapter. If the note is the last chapter, show the previous one. Label the block "Next in this series".
3. If the note has no series, show the 2 newest published notes of the same kind, not including itself. If fewer than 2 exist, fill from the newest notes of any kind. Label the block "More notes".
4. If no other published note exists, draw nothing.

### Failure behavior

| Event | Result | Who notices |
|---|---|---|
| Markdown file missing | NotFound page, `console.error` in dev | The author, in dev |
| `?section=` names no heading | Page stays at the top | Nobody needs to |
| Two headings have the same text | The second id gets `-2`, the third `-3` | Nobody needs to |
| Heading text is only symbols | Id becomes `section`, then `section-2` | The author, if links look odd |
| Browser has no scroll-driven animation | No progress bar | Nobody needs to |
| Find-in-page does not open the folded phone focus line | The match is hidden | The author, in the browser test |

There are no retries and no loading states beyond the existing body load.

---

# Change 2026-11-19: execution paths for ADR-047 to ADR-050 (revision 2)

## Visual Level

```mermaid
flowchart TD
    A[Run npm run build] --> B[Vite writes dist]
    B --> C[Plugin builds the route list]
    C --> D{Every route's Markdown file exists?}
    D -- no --> X[Fail the build and name the route]
    D -- yes --> E{Every description is 200 characters or fewer?}
    E -- no --> X
    E -- yes --> F[Write one HTML file per route]
    F --> G[Write sitemap, robots line and 404.html]
    G --> H{Route count equals file count?}
    H -- no --> X
    H -- yes --> I[Workflow uploads dist]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef old fill:#e9ecef,stroke:#6c757d,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class A,B,I old
    class C,D,E,F,G,H new
    class X fail
```

*Caption: grey exists today, green is new, red is a failed build. A failed build stops the workflow before upload, so the live site does not change.*

## Path 1: build time

1. `vite build` runs as today.
2. The plugin loads `portfolio.ts` and `experience.ts` from `src/data/` (not `proof.ts`).
3. It builds the route list (see `api.md`, route table). It keeps only records with `status: 'Published'`.
4. For each route with a Markdown body (note, case study, experience study) it checks that `src/content/<slug>.md` exists. A missing file is an error.
5. It checks each description length. Above 160 characters is a warning. Above 200 is an error.
6. It writes `dist/<route>/index.html` from `dist/index.html` with new head tags. The root element stays empty.
7. It writes `dist/sitemap.xml`, adds the `Sitemap:` line to `dist/robots.txt` (the file comes from `public/`), and writes `dist/404.html` as a copy of `dist/index.html` with a `noindex` robots tag.
8. It counts files against routes. A mismatch is an error.

Failure behavior: any error prints one line that names the route and the cause, and fails the build. The workflow stops. GitHub Pages keeps serving the last good deploy. There is no retry. A person fixes the data and pushes again.

## Path 2: a reader opens a real address

1. The browser asks for `/sakethai-portfoliogen/writing/<slug>/`.
2. GitHub Pages sends `writing/<slug>/index.html` with status 200.
3. The head script checks `location.hash`. For a normal address it does nothing.
4. The browser loads the JavaScript. The page is blank until React renders.
5. `createRoot` fills `#root`. React renders the page. `ScrollToTop` runs.
6. If the JavaScript fails to load, the reader sees a blank page. This is the same as today.

## Path 3: a reader opens an old hash address

1. The browser asks for `/sakethai-portfoliogen/` (the part after `#` is never sent).
2. GitHub Pages sends `index.html`.
3. The head script sees `#/writing/<slug>?section=x`. It calls `history.replaceState` with `/sakethai-portfoliogen/writing/<slug>/?section=x`.
4. React starts on the real path and shows the note, then scrolls to the section (ADR-043).

A crawler or link-preview bot stops at step 2. It sees the home page. This is the known cost of ADR-047. The inline script puts the slash before any `?`, so `#/writing/x?section=y` becomes `/writing/x/?section=y`.

## Path 4: an unknown address

1. The browser asks for `/sakethai-portfoliogen/nothing/`.
2. No file exists. GitHub Pages sends `404.html` with status 404.
3. React reads the path, matches no route, and shows the Not found page.

## Path 5: the Writing page with a tag

State: `kind` (from `?kind=`) and `tag` (from `?tag=`). Each can be empty.

| `kind` | `tag` | Result |
|---|---|---|
| empty | empty | "Start here" row, then all notes |
| set | empty | Notes of that kind (as today) |
| empty | set, known | Notes with that tag |
| set | set, known | Notes of that kind with that tag. If none, show the empty-state text. |

While `tag` is known, series cards are not shown. Each matching note, including a series chapter, shows as its own card. The tag value is URL-decoded before the match.
| any | unknown | The tag is ignored |
| unknown | any | The kind is ignored (as today) |

"Start here" shows only when both values are empty. A pill click sets `tag` and keeps `kind`. A second click on the active pill clears `tag`.

## Path 6: a reader clicks a link inside a note

1. The renderer already wrote the link as a real path, for example `/sakethai-portfoliogen/writing/<slug>/`. A heading link is `<path>?section=<id>`.
2. A click handler on the note body checks that the link is on the same site and has no modifier key.
3. If yes, the handler stops the default action and calls `navigate()`. If no, the browser follows the link as normal.
4. The router changes the page without a reload. `ScrollToTop` runs.

Failure behavior: a link that no route matches shows the Not found page. A test checks that no `#/` remains in rendered note HTML.

## Path 7: the old redirect address

1. The browser asks for `/sakethai-portfoliogen/research/`.
2. GitHub Pages sends `research/index.html`, status 200.
3. React runs the `Navigate` and moves to `/writing/?kind=research`.

## State transitions

The only state is the address. There is no stored state, so there is nothing to migrate.

## Theme: first paint and toggle (ADR-051, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Browser loads the page] --> B{Is JavaScript on?}
    B -- no --> C[Show light tokens]
    B -- yes --> D[Script reads saved choice]
    D --> E{Value is light or dark?}
    E -- yes --> G[Set class on html]
    E -- no or storage error --> F[Read system setting]
    F --> G
    G --> H[Page paints]
    H --> I[Reader clicks toggle]
    I --> J[Swap class and try to save]
    J --> K{Save worked?}
    K -- yes --> L[Choice kept for next visit]
    K -- no --> M[Choice lasts this visit only]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class D,E,F,G,I,J,K,L new
    class C,M fail
```

*Caption: green is new, red is where the feature degrades. Today none of these steps exist. The page always shows dark.*

### Path A: first paint

1. The browser reads `index.html`. The inline script runs in `<head>`, before the body.
2. The script reads `localStorage.theme` inside a `try` block.
3. If the value is exactly `light` or `dark`, the script uses it.
4. Otherwise the script calls `matchMedia("(prefers-color-scheme: dark)")`. A match gives `dark`. No match gives `light`.
5. The script sets `document.documentElement.className` to the result.
6. The body paints with the tokens of that class.
7. React starts. `ThemeProvider` reads the same class and storage key. It makes no visible change.

### Path B: the reader clicks the toggle

1. `ThemeToggle` calls `setTheme` with the opposite theme.
2. `next-themes` swaps the class on `<html>` and writes `theme` to `localStorage`.
3. The browser repaints. Every token user changes color at once.
4. The Sonner toast theme follows, because it reads the same value.

### Failure paths

| Failure | What happens | End state |
|---|---|---|
| `localStorage` throws (private mode, blocked data) | The script catches it and uses the system setting. A click still swaps the class. The write fails quietly. | Works for this visit. Choice is lost on reload. |
| Saved value is not `light` or `dark` | The script ignores it. | System setting applies. |
| JavaScript off | No class is set. | Light tokens show. Text stays readable. The toggle does not render. |
| Inline script has a syntax error | The class stays unset. React starts and `next-themes` sets it. | A flash of the wrong theme. Pages still work. |
| System setting changes while the page is open | No change. The page does not listen after first paint. | The reader's next visit follows the new setting, unless a choice is saved. |

### State transitions

| From | Event | To |
|---|---|---|
| no choice, system dark | page load | dark (not saved) |
| no choice, system light | page load | light (not saved) |
| any | click toggle | opposite theme (saved if storage works) |
| saved choice | page load | saved choice, whatever the system says |

No choice is ever cleared by the site. The reader clears it by clearing site data.

## Home page thread (ADR-053 to ADR-058, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Build the home page from static records] --> B[Draw hero copy and the stack ladder]
    B --> C[Make each proof card from its source record]
    C --> D{Is the source record there?}
    D -- no --> E[Drop that card and warn in dev]
    D -- yes --> F[Draw the card]
    F --> G[Draw featured cards with optional diagram, links and results]
    G --> H[Draw the published evaluation notes]
    H --> I[Draw contact]
    J[npm test] --> K{Do ladder links and card fields resolve?}
    K -- no --> L[Test fails, the build does not ship]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,G,H,J,K new
    class E,L fail
```

*Caption: green is new or changed. Red is a failure path. The drop-if-missing rule for proof cards exists today (ADR-032) and does not change.*

### Home render path (replaces the ADR-035 version above after approval)

1. Draw the eyebrow "AI Evaluation & Data Engineer", the role line and the two hero paragraphs.
2. Draw `stackLadder` as an ordered list, top layer first. A rung with `to` renders a link. A rung without `to` renders text and its "learning" label.
3. Make each proof card from its source record: production, research, app. Drop a card whose record is missing, and warn in dev (no change).
4. Draw the first three résumé experiences. The current role shows the fixed home sentence, not `caseStudy.plain`.
5. Take `work` records with `featured: true`, at most three, in data order.
6. For each card, draw the status label, the title, the plain line, then `diagram` if present, then the scope line.
7. If `results` is present, draw the monospace block with the title "From FINDINGS.md", linked to `proofLink.href`.
8. Draw the links row in this order: `github`, `proofLink`, case study. Leave out each missing one.
9. Draw the research block (next section), then contact. Do not draw the shipped list.

### Home Research selection (replaces the ADR-035 version above after approval)

1. Look up `system-one-guard-for-rag`, `calibrate-your-llm-judge` and `retrieval-vs-generation-failures` in `publications`, in that order.
2. Keep each one whose status is `Published`. Leave out the others.
3. Draw each card from its record: kind, date, title, plain line. Draw its diagram from the `noteDiagrams` map (`api.md`).
4. Link the section to `/writing?kind=research`.

### Failure behavior

| Event | Result | Who notices |
|---|---|---|
| A ladder `to` points to a missing or unpublished record | The new test fails | The author, at `npm test` |
| A featured record has no `diagram` | The card draws without a thumbnail | Nobody needs to |
| A diagram file is missing from `public/diagrams/` | The browser shows a broken image | The author, in the browser check. The new test also checks the file exists. |
| `FINDINGS.md` changes upstream | The home block shows old numbers | The author, at review. Nothing checks this automatically. |
| A selected evaluation note is unpublished | Its card is left out | Nobody needs to |
| More than three records have `featured: true` | Only the first three draw | The author, at review |

There are no retries and no loading states. The data is static.

### State transitions

None. The home page has no state beyond the theme (ADR-051).

## Stack chips on home cards (ADR-059, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Draw a home card] --> B[Draw the scope line or plain line]
    B --> C{Does the record have stack?}
    C -- yes --> D[Draw one chip per entry]
    C -- no --> E[Skip the chip row]
    D --> F[Draw the links row]
    E --> F
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class C,D new
    class E fail
```

*Caption: green is new. Red is the fallback. The scope line and links row exist today.*

The chip row sits between the scope line (or the diagram, on research cards) and the links row. There is no state and no failure beyond a missing field. A list over the limits fails `npm test`.

## Work page: curated, then archive (ADR-060 to ADR-062, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Build the Work page from static records] --> B[Look up each selected slug in order]
    B --> C{Found?}
    C -- no --> D[Leave it out, and the test fails]
    C -- yes --> E[Draw the full card with its first two notes]
    E --> F[Take every other record]
    F --> G[Group by category, skip empty groups]
    G --> H[Draw one line per record]
    H --> I[Draw the GitHub archive link]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,C,E,F,G,H new
    class D fail
```

*Caption: green is new or changed. Red is the failure path. The GitHub archive link exists today.*

### Work render path

1. Draw the header: "Five projects that show how I find AI failures, then everything else I have built."
2. For each slug in `selectedSlugs`, in order, find the work record. Leave out a missing one.
3. Draw the full card: label, title, plain line, `diagram`, scope line, `stack` chips, links (`github`, `demo`, `proofLink`, case study).
4. Under the card, list the first 2 published notes in `notes` order. If more exist, add "All N notes", linked to `/writing` filtered by the project's series or tag.
5. Take every record not in `selectedSlugs`. Group it by `category`, in `workCategories` order. Skip an empty group.
6. Draw each record as one line: title, plain line, then its links. A record with `repos` links each repository by its label.
7. Draw the GitHub repositories link. Do not draw the commit chart.

### Findings section path

1. A reader clicks "Seven findings" or "Findings". The link is `/work/geo-agent-bench?section=seven-findings`.
2. The article page scrolls to the heading with id `seven-findings` (ADR-043).
3. If no heading has that id, the page opens at the top. The new test fails first, because it checks the id.

### Failure behavior

| Event | Result | Who notices |
|---|---|---|
| A selected slug has no record | The card is left out | The author, at `npm test` |
| The findings heading is renamed | Links open at the top of the case study | The author, at `npm test` |
| A selected record has no diagram or stack | The card draws without it | Nobody needs to |
| The RAG Mini demo is asleep or down | The demo link opens slowly or fails | The reader. Nothing on the site checks it. |
| `FINDINGS.md` changes upstream | The site section shows old text | The author, at review |

There are no retries and no loading states.

## DigUp note: choosing a view (ADR-066, proposed 2026-11-25)

### Visual Level

```mermaid
flowchart TD
    A[Article page opens a record] --> B{Does the record have views?}
    B -- no --> C[Load the single body as today]
    B -- yes --> D[Read the hash]
    D --> E{Is it one of the three view ids?}
    E -- no --> F[Use public and replace the hash]
    E -- yes --> G[Pick that view's body]
    F --> G
    G --> H[Load the Markdown file]
    H --> I{Was it found?}
    I -- no --> J[Show the Not found page]
    I -- yes --> K[Render article, contents and reading time]
    K --> L[Tab click sets the hash and returns to step D]

    classDef old fill:#e5e5e5,stroke:#777,color:#222
    classDef new fill:#cfe3ff,stroke:#2a62b8,color:#10264d
    classDef fail fill:#ffd6d6,stroke:#b82a2a,color:#4d1010
    class A,C,H,K old
    class B,D,E,G,L new
    class F,J fail
```

Caption: Grey exists today. Blue is new or changed. Red is a failure path. Level 3 explainer: [adr-066-digup-three-views.html](docs/visuals/adr-066-digup-three-views.html).

### Path: open the note

1. The Article page finds the record by slug. Records without `views` follow the existing path and nothing changes for them.
2. For a record with `views`, the page reads `location.hash`, removes the `#`, and checks it against the view ids.
3. An unknown or empty hash selects `public`. The page replaces the hash with `#public` without adding a history entry, so the Back button does not trap the reader.
4. The page loads the Markdown file of that view. The loader is the existing `loadBody`.
5. The page renders the article, the contents list and the reading time from that file. The reading-progress bar resets.

### Path: switch view

1. The reader clicks a tab. Each tab is a link with `href="#<id>"`, so a middle click or a copied link also works.
2. The browser fires `hashchange`. The page runs steps 2 to 5 again for the new id and scrolls to the top of the article body.
3. Back and Forward move between views, because each click adds a history entry.

### Failure and retry

| Event | What the reader sees | Recovery |
| --- | --- | --- |
| Unknown hash such as `#private` | The public view, hash replaced with `#public` | None needed |
| The file for a view is missing | The Not found page | An author fixes the record. A test checks that all three files exist |
| The chunk fails to download | The Not found page, as for any note | The reader reloads. There is no automatic retry, as today |
| A private word is found in a note file or the build | The build fails and nothing deploys | The author removes the text |

### State

The only state is the active view id. It lives in the hash. It is not stored anywhere else, so a reload returns the same view.

## Article text at build time (ADR-067, proposed 2026-11-30)

## Visual Level

```mermaid
flowchart TD
    A[Take the next route] --> B{Does it point to another page?}
    B -- yes --> C[Write head tags only]
    B -- no --> D{Does it have a note file?}
    D -- no --> C
    D -- yes --> E[Read and render the note]
    E --> F{Is the root element in the template once?}
    F -- no --> G[Stop the build with the route name]
    F -- yes --> H{Is the article empty?}
    H -- yes --> G
    H -- no --> I[Write the file with head tags and article]
    classDef new fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef fail fill:#fee2e2,stroke:#dc2626,color:#111827
    class E,F,H,I new
    class G fail
```

Blue is new and red is the failure path. Grey steps exist today.

### Steps

1. The build writes the template, `dist/index.html`, as today.
2. The plugin checks the routes, as today. A missing note file stops the build.
3. For each route with `body` and no `canonicalPath`, the plugin reads `src/content/<body>.md`.
4. It calls `prepareArticle` with the route path and the site base. Links and image paths then match the live site.
5. It puts the title, the plain sentence and the article inside the root element, within an `<article>` element.
6. In the browser, React clears the root element and draws the page, as it does today.

### Failure and retry

A failure stops the build before upload, so the live site keeps the last good version. There is no retry. Fix the note or the code and build again. `404.html` and the home page stay without inserted text.
