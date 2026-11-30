# Portfolio Architecture

## Objective

Turn the portfolio from a long visual resume into a professional public-work system for three audiences:

1. Recruiters and hiring managers evaluating Applied AI Systems Engineer fit.
2. Engineers and researchers evaluating technical depth and reproducibility.
3. Future collaborators following FactoryMind, industrial AI, edge inference, and compute work.

The homepage will be a curated index. Detail pages will hold evidence.

## Information architecture

```text
Home
├── Positioning and current thesis
├── Selected work (3 items)
├── Experience preview and resume CTA
├── Recent publications (3 items)
├── Meaningful activity (5 events)
└── Contact / resume

Work
├── Production AI / enterprise RAG case study
├── SakethWiki case study
├── FactoryMind case study
└── Other project summaries

Experience
├── Animated chronological neural path
├── J&J (current)
├── HP
├── ECrent
└── Downloadable recruiter resume

Writing
├── Engineering essays
├── Build logs
└── Paper notes

Research
├── Working papers
├── Reproductions
├── Benchmarks / datasets
└── Research interests and collaboration status

Notes
└── Short, dated, lower-formality technical observations
```

## Component architecture

```text
App / routing
├── SharedShell
│   ├── Navigation
│   └── Footer
├── HomePage
│   ├── CompactHero
│   ├── SelectedWork
│   ├── RecentPublications
│   ├── ActivityLedger
│   └── ExperiencePreview
├── ExperiencePage
│   ├── NeuralTimeline
│   ├── ExperienceNode[]
│   └── ResumeCallToAction
├── CollectionPage
│   └── ContentCard[]
└── DetailPage
    ├── MetadataHeader
    ├── EvidenceLinks
    └── ProseContent

Typed content registry
├── work.ts
├── publications.ts
├── experience.ts
└── activity.ts
```

## Data flow

```text
Curated local content
        │
        ├── selected flag ──> Homepage
        ├── type/status ────> Collection filters
        ├── slug ───────────> Detail route
        └── evidence URLs ──> GitHub, demo, paper, dataset

Optional GitHub source
        │
        └── reviewed releases / milestones only
                    │
                    └── activity registry
```

No GitHub API or live contribution calendar is required for the first release. This avoids rate limits, fragile client-side fetching, misleading commit counts, and exposing low-signal activity. The content registry remains the source of truth.

## Visual system

- Retain a dark technical identity, purple/cyan as restrained accents, and the existing type scale where useful.
- Remove the full-screen particle network, floating badges, typing cursor, excessive glass treatment, and repeated technology chips from the main reading path.
- Use a calm editorial layout: strong typography, wider whitespace, thin borders, compact metadata, and one accent treatment per section.
- Desktop may use a slim persistent navigation rail or conventional top navigation. Mobile uses a compact top bar.
- Project detail pages may contain diagrams; the homepage should not contain full architecture diagrams.
- The Experience page may use a restrained animated neural-path metaphor: experience nodes activate in reverse chronological order and the connecting signal travels downward. It must remain readable with animation disabled.
- Respect `prefers-reduced-motion`; the timeline becomes a static connected path without loss of content or navigation.

> **Proposed amendment (2026-09-22).** The bullets above remain the baseline. The section *Visual upgrade: composition over spectacle* below proposes adding a bento-composed homepage fold, a type and spacing token system, and a small CSS-only motion layer. It does not bring back any of the removed effects. See ADR-015 to ADR-020.

## Contact surface

The redesign dropped the contact section without replacing it. The homepage currently ends on the activity ledger, and the only contact affordances are a hero link labelled `Contact` and a footer mail icon, both pointing at a bare `mailto:`.

A `mailto:` URL is a handoff to whatever the operating system has registered as the default mail client. On a machine where mail is read in a browser tab and no handler is registered — the common case on a work laptop — clicking it produces no visible effect at all. The link is not broken in any way a build or a link checker would detect; it simply hands off to nothing. That failure is silent, and it fails on the single action the site exists to produce.

The fix is to stop depending on the handoff. The address becomes readable text on the page, so the worst case is that a visitor reads it and types it somewhere else. The `mailto:` stays as a convenience for people whose machines do handle it, and a copy control covers everyone in between.

```text
Recruiter finishes reading
          │
          ▼
   Contact section
          │
          ├── reads sakethv7@gmail.com as visible text ── always works
          ├── clicks the address ──> mailto: ─────────── works if a handler exists
          ├── clicks copy ────────> clipboard ────────── works without a mail client
          ├── opens LinkedIn / GitHub
          └── downloads the résumé
```

*Every path out of the contact section works on its own; none of them is the only way through.*

Placement is the closing section of the homepage, after the activity ledger. This restores the `Contact / resume` node the information architecture above already claims, and it keeps the homepage a single readable narrative that ends on an action rather than sending the reader to a separate route for one line of text.

The section is new markup in the editorial style, not a revival of `src/components/Contact.tsx`. That component belongs to the pre-redesign visual system — glass panels, gradient buttons, scale-on-hover cards — which the redesign deliberately removed from the main reading path.

## Deployment-path-sensitive assets

The site deploys to a GitHub Pages *project* page, so it is served from `/sakethai-portfoliogen/` rather than from the domain root. Any absolute path written as `/something` therefore resolves to the wrong place in production while working perfectly in local development, where the base is `/`. This class of bug is invisible until deploy.

Three assets currently have it or are missing entirely:

- **Favicon.** `index.html` declares no icon link, so the browser falls back to its default probe of `/favicon.ico` at the domain root — not the project path. `public/favicon.ico` is deployed and never requested. Needs an explicit base-path-aware `<link rel="icon">`.
- **Social card image.** `twitter:card` is set to `summary_large_image` with no `og:image` to fill it, so every share of the site renders an empty card. For a portfolio whose main distribution channel is a pasted link, this is the highest-leverage asset on the page.
- **Not-found navigation.** `NotFound.tsx` links home with a raw `href="/"`, which leaves the site entirely on a project page. It must use router navigation instead.

The general rule: every URL that points at this site is either a router link or is composed from `import.meta.env.BASE_URL`. No raw absolute paths.

## Homepage content budget

- Hero: name, role, one-sentence thesis, four primary links.
- Selected work: exactly three entries.
- Recent publications: exactly three entries across writing/research/notes.
- Activity ledger: latest five meaningful events.
- No skills wall, certification catalogue, or full resume chronology on the homepage. Show a compact Experience preview that links to the complete chronology.
- A recruiter-visible resume action appears in the hero, Experience preview/page, and footer and opens or downloads the current approved PDF.

## Activity ledger semantics

An activity item must represent a public artifact or material milestone:

- released a project version;
- published a technical article or research note;
- opened a reproducible experiment or dataset;
- submitted, accepted, or revised a paper;
- shipped a documented system capability.

Ordinary commits, streaks, dependency updates, formatting changes, and private employer work are excluded. Each displayed event must link to evidence when public evidence exists.

## Delivery phases

### Phase 1: Professional homepage

Replace the current long homepage with the compact hierarchy and curated content. Reuse existing truthful material; do not invent research outputs.

### Phase 2: Detail system

Add Work, Writing, Research, Notes, and individual detail routes using typed local content.

### Phase 3: Publishing workflow

Add templates and a lightweight validation script so a new artifact can be published by adding one content record and its associated page content.

### Phase 4: Optional automation

Consider GitHub release ingestion or a build-time feed only after the manual ledger contains enough genuine activity to justify automation.

## Verification

- TypeScript build and lint.
- Desktop and mobile rendered inspection through HTTP.
- Every navigation item and evidence link checked.
- No unverifiable research, production, or performance claim introduced.
- Homepage scan test: identity, strongest work, recent output, and contact path understandable within 30 seconds.
- Experience order, role titles, employment type, dates, and locations reconciled against the supplied LinkedIn screenshots.
- The main timeline and home strip mirror the résumé: J&J, HP, and ECrent, reconciled against the approved resume. iDwTeam and the ASU graduate-assistant role carry `linkedinOnly: true` and appear only in the compact "Full history" list at the bottom of the Experience page, which links out to LinkedIn.
- Resume PDF opens directly, downloads with a meaningful filename, and contains working LinkedIn, GitHub, and portfolio links.
- The email address is readable as text without clicking anything, and the copy control reports success.
- A production build is served from a subpath and checked for favicon load, social card metadata, and not-found navigation.

## Visual upgrade: composition over spectacle

**Status:** Proposed, awaiting review. Nothing in this section is implemented.

### Complexity tier

The tier is a **single-process static tool**: a client-rendered Vite SPA served as files from GitHub Pages. The upgrade does not change it. It adds no server, no CMS, no runtime data fetch, and no animation library. A "stunning" portfolio does not need a higher tier. If anything the upgrade shrinks the system, because it removes about 45% of the shipped JavaScript and 65% of the shipped CSS (measured below).

### The diagnosis

The current site is readable and honest. It isn't memorable, for three structural reasons that polish alone won't fix.

**The first viewport shows no evidence.** At a 1024×768 viewport, the fold contains a name, a sentence, and four links. The strongest facts on the site are an enterprise RAG system serving about 140,000 users, a current role at J&J, and three flagship systems. All of them sit at least one scroll down. A recruiter's first impression is a claim, not proof.

**Every section has the same rhythm.** Each homepage block repeats one pattern: eyebrow, large serif `h2`, a list of rows separated by `border-top`. Repetition makes a page calm, but it also means nothing tells the eye what matters most. Visual hierarchy means varying size, position, and density so importance is readable before any text is read. At the moment it comes almost entirely from font size.

**The type and spacing scales are ad hoc.** `index.css` uses more than 30 distinct `font-size` values and more than 20 distinct spacing values (18, 22, 24, 25, 28, 30, 36, 38, 42, 45, 54, 60, 64, 68, 70, 80, 86, 90, 92, 110, 120 px). A *modular scale* picks one ratio and derives every size from it. With one, sizes relate to each other, and the page reads as designed rather than assembled. The largest current jump is from `h2` (3.8rem) straight to `h3` (1.45rem), a 2.6× gap with nothing in between. Meanwhile, activity text sits at 0.7–0.8rem, about 12px, which is below comfortable reading size.

### The proposal in one sentence

Recompose the homepage fold as a **bento grid** that puts identity and evidence in the same first viewport. Put **design tokens** under every size and gap. Add **one signature interaction** (a cursor-following spotlight on tiles) plus restrained entrance motion. All of it in CSS.

A *bento grid* is a layout of unequal rectangular tiles on a shared grid, named after the Japanese lunch box. Its value is not the trend. Tile *size* becomes a hierarchy signal: the most important item gets the largest cell, so importance is visible before anyone reads.

### Homepage structure after the change

The content budget from *Homepage content budget* is unchanged. The bento does not add content. It merges three existing blocks (hero, experience preview, selected work) into one composed grid. Publications, activity, and contact stay below it as editorial sections.

```text
Desktop ≥ 1024px — 4 columns, 6 rows of --tile-row

┌───────────────────────────────────────┬─────────────────┐
│ IDENTITY                     (3 × 2)  │ NOW      (1×1)  │
│ eyebrow · h1 · thesis · CTAs          │ ● J&J · Data    │
│                                       │   Scientist     │
│                                       ├─────────────────┤
│                                       │ METRIC   (1×1)  │
│                                       │ ~140k users     │
├───────────────────────┬───────────────┼─────────────────┤
│ FLAGSHIP: ENT. RAG (2×2)│ SakethWiki    │ RoastRank       │
│ summary · tags ·      │ (1×1)         │ (1×1)           │
│ "private case study"  ├───────────────┴─────────────────┤
│                       │ THESIS  (2×1)                   │
│                       │ Stack to silicon …              │
├───────────────────────┴───────────────┬─────────────────┤
│ EXPERIENCE STRIP  (3 × 1)             │ RÉSUMÉ  (1×1)   │
│ J&J → HP → ECrent  · chronology →     │ download · copy │
└───────────────────────────────────────┴─────────────────┘

Tablet 640–1023px — 2 columns; identity spans 2, flagship spans 2.
Mobile < 640px   — 1 column; DOM order = reading order.
```

*Size encodes importance: identity and the flagship get the biggest cells, and the one real metric gets its own tile so it is seen at a glance.*

The DOM order is identity, now, metric, enterprise-RAG flagship, SakethWiki, RoastRank, thesis, experience strip, résumé. That order also works as the single-column mobile order and the screen-reader order. `grid-template-areas` moves tiles visually without changing it. This matters because CSS Grid can place items anywhere, and if visual order drifts from DOM order, keyboard and screen-reader users navigate a different page than sighted users see.

### Component changes

```text
PortfolioShell (unchanged role)
└── Index
    ├── BentoHero            NEW   composes the tiles below
    │   ├── BentoTile        NEW   one presentational wrapper, 5 variants
    │   └── (content pulled from data/, never hardcoded)
    ├── PublicationsSection  (existing markup, moved out of Index)
    ├── ActivitySection      (existing markup)
    └── ContactSection       (unchanged)

src/data/site.ts             NEW   resume URL, GitHub, LinkedIn, email — one place
src/hooks/useSpotlight.ts    NEW   ~15 lines; writes pointer position to CSS vars
src/styles/tokens.css        NEW   type, space, radius, motion tokens
src/index.css                     rewritten onto tokens; same class names where kept
```

There are two new components and one hook. `BentoTile` is a real reuse boundary, since there are nine tiles. `BentoHero` exists because the grid's area names and responsive rules belong together. No other abstraction is proposed.

### Motion layer

Motion should mean something. Here there are three kinds, each with a reason.

| Motion | Trigger | Why it exists | Mechanism |
|---|---|---|---|
| Hero stagger | first paint | Guides the eye in reading order: name, thesis, action | CSS `@keyframes`, `--i` index var, 60 ms steps |
| Scroll reveal | section enters viewport | Marks section boundaries as you read | CSS `animation-timeline: view()` inside `@supports` |
| Tile spotlight | pointer over a tile | The signature: the tile "lights up" where attention is | 1 pointer handler → `--mx/--my` → `radial-gradient` |
| Link arrow nudge | hover / focus | Affordance: "this goes somewhere" | `transform: translateX(3px)` |
| Live dot | always, on NOW tile | Signals "current" without the word | `opacity` + `scale` on a pseudo-element |

Every animated property is `transform` or `opacity`. The browser can run these on the *compositor*, the GPU-side thread that moves existing layers without repainting pixels. Animating `box-shadow`, `width`, or `background-position` forces a repaint on every frame. The current `neural-pulse` keyframe animates `box-shadow` forever on five nodes, so it gets rewritten to animate `opacity` on a pre-rendered glow layer instead.

All motion is progressive enhancement, per ADR-010. Under `prefers-reduced-motion: reduce`, or in a browser without scroll-driven animations, every element renders in its final state.

### Performance and clean-code findings (measured 2026-09-22)

| Finding | Evidence | Fix | Effect |
|---|---|---|---|
| Unused providers in entry bundle | `QueryClientProvider`, `TooltipProvider`, two toasters, zero consumers | Remove from `App.tsx` | Entry JS **107.3 → 61.8 kB gz** (measured) |
| Tailwind scans 62 dead modules; live pages use zero utilities | `grep` of live classNames finds no utility classes | Delete dead modules, or narrow `content` globs | CSS **14.0 → 4.8 kB gz** (measured) |
| JetBrains Mono downloaded, never used | CSS uses `ui-monospace` in all 5 mono rules | Drop it from the font URL | One fewer font request |
| Display face is Georgia (system fallback) | `h1, h2 { font-family: Georgia … }` | One variable display serif (see open questions) | Distinctive type |
| Resume URL string built in 4 files, 7 times; social URLs in 3 files | `grep BASE_URL` | `src/data/site.ts` | One edit point |
| `scrollIntoView({behavior:'smooth'})` in hero ignores reduced motion | `Index.tsx:20`; the explicit option overrides the CSS | Respect the media query | Accessibility bug |
| Infinite `box-shadow` animation ×5 | `neural-pulse` | Opacity on pseudo-element | No per-frame repaint |
| `ArrowDown` rendered then always `display:none` | `Experience.tsx:30`, `.timeline-arrow` | Delete | Dead DOM |
| Experience card moves 5px on hover | `.experience-card:hover { transform: translateX(5px) }` | Border and glow only | Text doesn't jump while it's being read |
| No `:focus-visible` style | none in `index.css` | Token-colored outline | Keyboard polish |
| Conflicting `.site-nav` gap/overflow overrides | 3 rules across 2 media queries | Consolidate | Clarity |
| Dead Tailwind theme tokens | `cyber`, `neon`, `gradient-*` reference vars that don't exist; 9 unused keyframes | Remove | Clarity |
| `lovable-tagger` dev plugin and Lovable favicon | `vite.config.ts`, `public/favicon.ico` | Done 2026-10-28: plugin removed, favicon replaced with an SV monogram (`favicon.svg` plus a 16/32/48 ICO) | One fewer dev dependency, no template branding |

### Performance budget (new invariant)

| Asset | Budget (gzip) | Current | After |
|---|---|---|---|
| Entry JS | ≤ 65 kB | 107.3 kB | ~62 kB + ~0.5 kB hook |
| CSS | ≤ 8 kB | 14.0 kB | ~4.8 kB + new rules |
| Web fonts | ≤ 2 families | 2 (1 unused) | 2 (both used) |
| Infinite paint-triggering animations | 0 | 5 | 0 |

## Long-form pages: first case study and first post (shipped 2026-09-23)

### Why this exists

The homepage's first flagship card, Enterprise AI quality systems, is the strongest evidence on the site and the only one that leads nowhere. It says "case study forthcoming". The Writing tab is hidden (ADR-022) because nothing is published. Both problems have the same fix: a way to publish one long page of prose. This section adds the smallest version of the "Phase 2: Detail system" that was planned but never built.

### Complexity tier

**Single-process static tool, unchanged.** The site stays a client-rendered Vite SPA on GitHub Pages. Two routes and two Markdown files are added. There is no server, CMS, database, or build-time content pipeline. A higher tier would buy scheduled publishing or per-article server rendering, and neither is needed for two pages.

### What gets added

A **detail route** is a URL pattern with a variable part, such as `/#/writing/:slug`. The `:slug` is a short, URL-safe name for one item, like `retrieval-vs-generation-failures`. The page reads the slug from the URL, finds the matching record, and renders it.

| Piece | Where | What it does |
|---|---|---|
| `/#/work/:slug` | `App.tsx`, new `Article` page | Case study for a Work item that has one. |
| `/#/experience/:slug` | `App.tsx`, `Article` page | Case study attached to a job in `experience.ts`. Only `enterprise-ai-quality` (Johnson & Johnson role) has one. It is deliberately not a Work item: employer work is shown under Experience, not as an own project. |
| `/#/writing/:slug` | same `Article` page | One published post. |
| Markdown bodies | `src/content/<slug>.md` | The prose itself, one file per page. |
| Metadata | `portfolio.ts` | Title, date, summary, and which Markdown file to load. |
| Renderer | `marked`, inside the lazy `Article` chunk | Turns Markdown into HTML. See ADR-023. |

### Data flow

```text
visitor opens /#/writing/retrieval-vs-generation-failures
      │
      ▼
Article page (lazy chunk: page code + marked)
      │  reads :slug from the URL
      ▼
portfolio.ts record ──► no match or status ≠ Published ──► NotFound
      │ match
      ▼
import.meta.glob('src/content/*.md', ?raw)  ──►  marked(markdown)  ──►  rendered article
```

*Caption: the URL picks a record, the record picks a Markdown file, and the file is converted to HTML in the browser. Nothing is fetched from a server except the page's own JavaScript chunk.*

`import.meta.glob` is a Vite feature that finds files matching a pattern at build time and turns each one into a separate chunk. So each article's text downloads only when someone opens that article, and the homepage bundle does not grow.

### What changes on existing pages

- The Enterprise AI card swaps "Private / case study forthcoming" for a "Read the case study" link.
- **Writing returns to the nav only when at least one post has status Published.** The nav reads this from the data, so it can't show an empty tab again (ADR-022 stays true automatically).
- **Research follows the same rule (2026-10-27).** The two GEO pieces summarize other people's work, so they are `Research note` items, not engineering notes. Research appears in the nav once a Published research note exists. The Writing list and the hero's note count leave research notes out.
- The home "Writing & research" block stays hidden. One post doesn't fill it. Revisit at three.
- Every route change resets scroll to the top (`ScrollToTop` in `App.tsx`, 2026-09-23). HashRouter keeps the previous page's scroll position, so without this a link from the bottom of one page opens the next one mid-page. The reset also runs on back/forward: plain `<a href="#/...">` links inside article Markdown arrive as back/forward-style (`POP`) navigations, and the browser doesn't restore scroll for hash routes anyway. The cost is that Back returns to the top of the previous page, not to where the reader was. The reset is instant because the site sets `scroll-behavior: smooth`. In-page scrolls such as the homepage Contact link don't change the route, so they're unaffected.
- The case study shipped without an outcomes section (Saketh's call, 2026-09-23). Add one when shareable results are confirmed.

### Confidentiality boundary for the case study

The case study describes employer work, so it gets a written boundary instead of case-by-case judgment. It may say: the problem, the approach, the architecture in generic terms (LLM-as-judge, regression tests, trace-linked failure analysis), public tool names already on the résumé (AWS Bedrock, Databricks, Power BI, Arize Phoenix, ServiceNow), and the ~140,000-user scale already on the résumé. It may not say: the internal system name, team or org names, internal metric names, screenshots, real queries, or any number that isn't already on the published résumé unless Saketh confirms it is shareable.

### Where posts live and how they travel

The portfolio is the **canonical** copy, meaning the one original that other copies point back to. A LinkedIn post then links to it (ADR-024). Medium or dev.to cross-posts are optional later and should state the canonical URL.



These are recorded rather than resolved, because resolving them is a larger task than the current change.

**Does "visually stunning" override ADR-005?** ADR-005 chose "less immediately flashy … more distinctive and readable." The upgrade is written to respect that: every added effect is composition, type, or motion under 400 ms, and nothing decorative runs in the reading path. If the goal is instead the heavier style (WebGL hero, particle fields, scroll-jacked storytelling), that is a different ADR and a different performance budget. That call is yours.

**Display typeface.** The recommendation is *Newsreader* (variable, optical-size axis, Google Fonts), replacing Georgia for `h1`/`h2`. Alternatives are *Fraunces* (more personality, warmer) or keeping Georgia (no download, least distinctive). This is a taste decision.

**Should the flagship tile be the enterprise RAG work?** It is the strongest evidence, but it is private work with no public link. The tile can only say "case study forthcoming". SakethWiki is public and linkable, but a weaker signal. The current proposal leads with the enterprise RAG work, unnamed (the internal system name is never published), and keeps the private label.

**Dead-module deletion was deferred to an "explicitly requested pass".** This upgrade needs it: narrowing Tailwind's globs is the alternative, but it leaves 62 unreachable files in the repo. Approving this design counts as that request unless you say otherwise.

**Docs location.** The global convention is `docs/`. These four files live at the repo root. They are updated in place here rather than moved, to avoid a parallel copy. Moving them is a one-line decision.

**Route transitions are deferred.** The View Transitions API would cross-fade between routes. React Router only wires it into *data routers* (`createHashRouter`), and this app uses the `<HashRouter>` component. Migrating is a separate, small change with its own ADR.

**The delivery phases in this document describe a system that was only partly built.** Phase 2 promised individual detail routes; `App.tsx` registers six routes and no `:slug` route exists. Phase 3's publishing templates and validation script do not exist. The document is aspirational in places where it reads as descriptive, and a reader cannot currently tell which is which.

**`api.md`'s type definitions do not match the shipped content registry.** `src/data/portfolio.ts` defines a flatter `WorkItem` with a different category vocabulary, a `PublicationItem` with three literal kinds and three statuses, and an `ActivityItem` without categories or IDs. The documented types are the richer intended design; the code is the simpler thing that was actually built. Neither is wrong, but only one of them is true today. The route table in that file is corrected as part of this change; the type contracts are not, because reconciling them means deciding whether to grow the code or shrink the docs.

**The component architecture tree names components that no longer exist** (`SharedShell`, `CompactHero`, `SelectedWork`, `DetailPage`, and the four separate content registry files). The shipped structure is `PortfolioShell` plus page-level composition, with all content in a single `portfolio.ts`.

**Sixty-two modules are unreachable from the entry point.** Thirteen pre-redesign components (`Hero`, `Navigation`, `About`, `Projects`, `Skills`, `Certifications`, `Contact`, `Footer`, `ParticleBackground`, `ProductionWork`, `SystemDesign`, `CurrentFocus`, and the old `Experience`), `App.css`, `use-mobile.tsx`, and forty-five unused shadcn primitives. They still fall inside the Tailwind content globs, so they inflate the generated stylesheet. Deletion is deferred to a separate, explicitly requested pass.

**Three unused providers are mounted in `App.tsx`** — `QueryClientProvider` with no queries, plus `Toaster`, `Sonner`, and `TooltipProvider` with no consumers. Deferred to the same pass.

**Per-article link previews won't work under HashRouter (new, 2026-09-22). Resolved by ADR-047 and ADR-048 (2026-11-19, not yet merged): real paths and one HTML file per route with its own tags. The text below is the old state.** When LinkedIn builds a preview card it fetches the URL without running JavaScript and without the part after `#`. Every article link therefore previews as the homepage's title and image. Fixing it needs either real paths (`BrowserRouter` plus a GitHub Pages 404 redirect trick) or pre-rendered HTML per article. Both are larger changes. For now the LinkedIn post text has to carry the pitch itself.

**Back doesn't restore scroll position (new, 2026-09-23).** Since every route change resets to the top, Back lands at the top of the previous page. Restoring it would mean saving the position per history entry and reapplying it after lazy pages finish rendering. That's worth doing only if readers start moving back and forth between long pages.

**Case study outcomes are unconfirmed (new, 2026-09-22).** The résumé states scope (~140,000 users, thousands of queries evaluated daily) but no before/after results. The draft marks every place an outcome would go with `[CONFIRM]`. A case study without outcomes is still worth publishing, but it is weaker. Saketh decides what is shareable.

## Plain-language layer (proposed 2026-10-05)

### Visual Level

```mermaid
flowchart TD
    A[Recruiter opens a page] --> B[Read the plain sentence]
    B --> C{Does it make sense without tech background?}
    C -- no --> D[Reader leaves]
    C -- yes --> E[Read the outcome or story]
    E --> F{Want more detail?}
    F -- no --> G[Click resume or contact]
    F -- yes --> H[Read the For engineers part]
    H --> I[Open the full note or case study]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef changed fill:#fff3cd,stroke:#8a6d00,color:#111
    class B,C,E new
    class H changed
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class D fail
```

*Caption: the reader's path through one card or page. Green steps are new: a plain sentence now comes first and decides whether the reader continues. Amber is changed: the technical summary still exists but moves lower. Red is the failure path we are fixing, a reader who leaves at the first sentence.*

### Why this exists

The site's strongest material is its articles. They open with a problem or a story. But a reader reaches an article only through a card or a list row, and those hold keyword lists. A recruiter who is not an engineer reads "retrieval memory, trace-driven evaluation, review-gated knowledge evolution", cannot tell what it means, and leaves. The articles never get read.

The fix is about order, not depth. Each item gets one new plain sentence. It leads. The existing technical summary and tags stay, one step lower, labelled "For engineers". A technical reader loses nothing. A non-technical reader gets a way in.

### Complexity tier

**Single-process static tool, unchanged.** The site stays a client-rendered Vite SPA on GitHub Pages. This change adds one string field to two types, a few CSS rules, and rewritten copy. It adds no route, dependency, build step, or runtime logic. A higher tier would buy nothing, because the problem is wording and order.

### What changes

| Surface | File | Change |
|---|---|---|
| Home hero line | `src/pages/Index.tsx` | Replace the keyword thesis with a plain statement of the problem and what I do. |
| "Where I'm heading" line | `src/pages/Index.tsx` | Remove. Industrial and edge claims leave the hero (ADR-027). |
| Section headings on home | `src/pages/Index.tsx` | Replace vague headings ("Systems with depth", "Meaningful momentum") with headings that say what the section holds. |
| Featured cards | `src/pages/Index.tsx` | Show `plain`, then a "For engineers" block with the existing summary and tags. |
| Work archive rows | `src/pages/Work.tsx` | Same pattern. |
| Writing list rows | `src/pages/Collection.tsx` | Same pattern. |
| Article header | `src/pages/Article.tsx` | Show `plain` as the lead. The existing summary moves under the "For engineers" label. |
| Data | `src/data/portfolio.ts` | Add required `plain` to `WorkItem` and `PublicationItem`. Write it for all 22 work items and 15 notes. |
| Link preview and meta tags | `index.html` | Rewrite `og:description` and `description` in plain words. Remove "industrial machines and edge compute". |
| Contact intro | `src/components/ContactSection.tsx` | Remove "edge compute" from the intro line. |
| Case study intro | `src/content/enterprise-ai-quality.md` | Add a short "In one paragraph" quote at the top. No other body changes. |
| Copy rules | `CLAUDE.md` (new) | Five rules for every future sentence. Written 2026-10-05. |

Article bodies are not rewritten. They are already story-led.

### Data flow

```text
portfolio.ts  ──► item.plain + item.summary + item.tags
                       │
     ┌─────────────────┼──────────────────┐
     ▼                 ▼                  ▼
 Index card        Work/Writing row   Article header
 plain (large) ─►  plain (large) ─►   plain (lead)
 For engineers:    For engineers:     For engineers:
 summary + tags    summary + tags     summary
```

*Caption: one field feeds three surfaces. There is no second source of copy, so the plain sentence and the technical summary cannot drift into two different descriptions of one project without someone editing the same record.*

### Acceptance test

The change is done when the copy passes a human test, not when the code compiles. Show the home page to three people with no engineering background for 10 seconds each. Ask: "What does this person do?" If at least two can answer in their own words, the copy works. If fewer than two can, rewrite the hero and the three featured sentences and test again with new people. Reusing the same people measures memory, not clarity.

### Open questions

**Outcomes were supplied on 2026-10-05, with open wording questions.** Saketh gave the results below. They satisfy copy rule 3 (confirmed by Saketh). The exact wording waits on the questions after the table.

| # | Result as stated by Saketh | Plain form (draft) | Open question |
|---|---|---|---|
| 1 | An LLM-judge pipeline scored relevance, answer correctness, and hallucination on a subset of one day's data. Splitting scores by query category showed missing FAQ content on a few HR, payroll, and expense topics. Added content improved retrieval and raised response and containment rates by 10%. | "I built a grader for an enterprise assistant. It showed which topics had no good article. We added content, and answers and self-service resolution rose 10%." | Is 10% a relative gain or percentage points? Same for "response rate". |
| 2 | Fixed bad topic classification in the backend that was distorting KPIs. Containment, query resolution rate, and deflection rate each improved 3 to 5%. | "Questions were filed under the wrong topic, which skewed every report. I fixed it, and three resolution measures each rose 3 to 5%." | Relative or points? Are the three measures to be named plainly as "resolved without a human"? |
| 3 | Production support and business operations lead on the project: triaged and debugged issues from reporting data and session traces. Built role-based chatbots for a business unit separating from the parent company. | "I also fixed live problems in the assistant and built role-specific chatbots for a business unit that was splitting off." | Say "separating business unit", or leave out? |

Additional true, generalized results found in the project repos (no new numbers):

- **A helpful answer is not the same as an answer with a link.** I rebuilt the check that labels each reply, so it judges whether the reply fulfilled the request. Article presence became supporting evidence only.
- **A complaint can only be blamed on an answer that came before it.** I added a time-order rule to the matching of failed answers to later support cases, and tested the same-day, one-week, and missing-date edges.
- **A learning app that refuses to mark a topic complete on its own.** From the learning roadmap: ingesting a note never marks a layer complete. A human decides.

Kept off the site by default:

- **Immigration and work-authorization wording.** It does not belong on a public page.
- **The counts "15 production bug fixes, 7 features, 12 reporting tasks".** Saketh wrote them. They are not on the published résumé. Publish only with confirmation.
- **The named vendors in the content gaps.** Plain form says "HR, payroll, and expense topics".
- **Row counts from the internal procurement review.** Not confirmed public.

**Résumé sync.** Rule 3 allows the numbers on the site, but a recruiter who opens the résumé PDF should see the same claims. Add results 1 and 2 to the base résumé, or the site and résumé will disagree (see ADR-022 on keeping them in sync by hand).

**Writing is hidden from the home page (ADR-022).** The best plain-language material on the site is the 15 notes, and the home page shows none of them. Surfacing three on the home page would give a non-technical reader a story to read. That is a layout change outside this plan. It needs its own decision.

**Unreachable components still hold the old copy.** The unused `Hero`, `About`, `CurrentFocus`, and `ProductionWork` components contain phrases such as "ServiceNow-based" and "25K+ monthly queries". They do not render. They remain until the separate deletion pass named above. This change does not touch them.

**Docs location.** These docs live at the repo root, not `docs/`. They are updated in place, as before.

**Contradiction found.** The "Information architecture" section earlier in this file still lists "Recent publications (3 items)" on Home, and FactoryMind as a Work case study. The shipped site does neither (ADR-022). Not fixed here.

## Proposed evidence-first homepage upgrade (2026-10-10)

Keep three homepage cards, each proving a different systems capability: SakethWiki for review-gated knowledge, Lekhni for local-first ingestion, and the SDLC Intelligence Agent for event-driven engineering workflow. Keep RoastRank in the archive.

Enterprise RAG work belongs under Experience because it is employment evidence, not a public repository. Its detail route should add a compact system diagram, a role-and-evidence boundary, and a visible résumé/contact CTA. Homepage selections and Experience case-study previews should disclose one evidence status: `Production / enterprise`, `Public prototype`, `Private prototype`, or `Experimental / public-data validation`.

## Hero proof cards and one primary action (proposed 2026-10-27)

**Status:** Proposed, awaiting review. Nothing in this section is implemented. See ADR-031 to ADR-033.

### Visual Level

```mermaid
flowchart TD
    A[portfolio.ts and experience.ts records] --> B[Build three proof cards]
    B --> C{Is each source record present?}
    C -- no --> D[Drop that card]
    C -- yes --> E[Render cards beside the thesis]
    D --> E
    E --> F[Reader opens one card's evidence]
    E --> G[Reader clicks Get in touch]
    G --> H[Contact section shows the email as text]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef changed fill:#fff3cd,stroke:#8a6d00,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,C,E,F new
    class G changed
    class D fail
```

*Caption: green is new (the cards and their build step). Amber is changed (the hero now has two named actions). Red is the failure path: a missing record drops its card and never shows a placeholder.*

### Why this exists

A **proof card** is a small block with three parts: a claim, one line of evidence, and one link to the full evidence. The idea comes from kavitaayein.com, which Saketh reviewed on 2026-10-27. That site puts each claim next to its proof in the first viewport.

Our hero has the opposite shape. It makes three strong claims in one paragraph: RAG evaluation, failure tracing, and about 140,000 employees. The proof for each claim sits lower on the page or on another route. The 2026-09-22 diagnosis in this file already said it: "A recruiter's first impression is a claim, not proof."

The hero also has four links with near-equal weight. A **primary action** is the one control that a page styles as the main next step. Today "Explore the work" has that style, but the reader cannot tell why. This change keeps two named actions, one per reader goal. "Get in touch" is filled and leads to the email. "View résumé" is outlined and opens the résumé. GitHub stays a plain link.

### Complexity tier

**Single-process static tool, unchanged.** The site stays a client-rendered Vite SPA on GitHub Pages. The change adds one small data module, some markup in `Index.tsx`, and CSS. It adds no route, no dependency, no fetch, and no client state. A higher tier would buy nothing, because the cards read records that are already in the bundle.

### Hero layout after the change

```text
Desktop ≥ 1024px — two columns inside the hero

┌──────────────────────────────────┬───────────────────────────┐
│ eyebrow: Applied AI Systems Eng. │ ┌───────────────────────┐ │
│ h1: Saketh Velidimalla           │ │ Built evals, guard-   │ │
│                                  │ │ rails, and KPI pipe-  │ │
│ thesis (unchanged text)          │ │ lines for a production│ │
│                                  │ │ RAG chat system       │ │
│ [ Get in touch ]  ← filled       │ │ ~140,000 employees  → │ │
│ [ View résumé ]   ← outlined     │ ├───────────────────────┤ │
│ GitHub            ← plain link   │ │ 16 engineering notes  │ │
│                                  │ │ Newest: …           → │ │
│                                  │ ├───────────────────────┤ │
│                                  │ │ ┌───────────────────┐ │ │
│                                  │ │ │ SakethWiki screen │ │ │
│                                  │ │ └───────────────────┘ │ │
│                                  │ │ A knowledge app I use │ │
│                                  │ │ daily               ↗ │ │
│                                  │ └───────────────────────┘ │
└──────────────────────────────────┴───────────────────────────┘

Below 1024px — one column: eyebrow, h1, thesis, actions, then the three cards.
```

*Caption: the claim is on the left and its proof is on the right, in the same first viewport. On a phone the cards follow the actions, so the DOM order stays the reading order.*

The DOM order is eyebrow, `h1`, thesis, "Get in touch", "View résumé", GitHub, card 1, card 2, card 3. CSS Grid places the cards in the right column on desktop. It does not reorder them. Keyboard and screen-reader users meet the same order on every screen width.

### What changes

| Surface | File | Change |
|---|---|---|
| Proof card data | `src/data/proof.ts` (new) | Builds the three cards from `experiences`, `publications`, and `work`. Counts notes. Drops a card if its record is missing. |
| SakethWiki screenshot | `public/proof/sakethwiki.webp` (new) | One screenshot for card 3. Width 800 px or less, about 100 kB or less. Loaded with `loading="lazy"` and a fixed aspect ratio. |
| Hero markup | `src/pages/Index.tsx` | Wraps the hero in a two-column grid. Adds the card list. Keeps the thesis text as it is. |
| Hero actions | `src/pages/Index.tsx` | Filled "Get in touch" button (scrolls to the email). Outlined "View résumé" button (opens `/resume`). "GitHub" stays a plain link. "Explore the work" leaves the hero. |
| Scroll to contact | `src/pages/Index.tsx` | Uses `behavior: 'auto'` when `prefers-reduced-motion: reduce` matches. Fixes the bug in the 2026-09-22 findings table. |
| Styles | `src/index.css` | `.hero-grid`, `.proof-list`, `.proof-card`, an outlined-button style, and a card image style. Uses existing colors. |

Nothing else on the home page changes. The experience preview, the featured cards, the activity list, and the contact section stay as they are.

### Data flow

```text
experiences (J&J caseStudy) ──► card 1: claim (hand-written), scale (résumé), link to /experience/:slug
publications (Published)    ──► card 2: count N, newest title, link to /writing
work (sakethwiki.github)    ──► card 3: claim (hand-written), screenshot, link to repository
                                     │
                                     ▼
                         heroProof: ProofCard[] (0 to 3)
                                     │
                                     ▼
                         Index.tsx hero renders the list
```

*Caption: three existing records feed three cards. The module computes counts and links. It writes only the claim text and the 140,000 figure by hand, and that figure must match the résumé.*

### Homepage content budget (amended)

This change amends the hero line in *Homepage content budget* above.

- Old: "name, role, one-sentence thesis, four primary links."
- New: "name, role, one-sentence thesis, two named action buttons, one plain link, and at most three proof cards."

The other budget lines stay.

### Acceptance test

ADR-028's 10-second test gets one more question. After 10 seconds, ask: "What is one thing this person has proven?" The change passes if at least 2 of 3 people name a fact from a card. A failed round needs three new people, as before.

### Open questions

**Resolved on 2026-10-27.** Saketh answered three questions from the first draft.

- Card 3 is SakethWiki, not RoastRank. SakethWiki is a full application (Capture, Chat, Revise, Browse, Dashboard), and a screenshot shows that at a glance.
- The hero keeps both actions. "Get in touch" leads to email. "View résumé" opens the résumé. They serve different goals (ADR-033).
- Card 1 names the wider build scope. See the scope list below.

**What is the 10% a share of? (resolved 2026-10-27)** Saketh confirmed it is **percentage points**: response and containment rates rose by 10 points. The case study and the Experience entry now say so. Card 1 can now carry this outcome. That is a separate copy decision. The unit of the "3 to 5%" result is still open.

*Original question:* The case study says: "response and containment rates rose by 10%." Two terms need a definition.

- **Response rate** is the share of user questions that got an answer, not a fallback such as "I could not find that."
- **Containment rate** is the share of conversations that ended without a hand-off to a person: no live chat and no support case. The site calls this "self-service resolution."

The open part is the unit. Example: containment was 40% before the content fix.

- If it rose by 10 **percentage points**, it is now 50%. That is a 25% relative gain.
- If it rose by 10% **relative**, it is now 44%. That is 4 percentage points.

Only Saketh's dashboard can say which one is true. The same question applies to the "3 to 5%" result from the topic-label fix. Until it is answered, card 1 shows scale only.

**Which SakethWiki screenshot? (decided 2026-10-27, pending approval)** Saketh supplied four screens: Capture, Chat, Revise, and Browse. The card uses the **Chat** screen. It shows a question, an answer with cited `[[note]]` links, and the Nuance / Correction / Contradiction / Example feedback row. That is the RAG-with-citations pattern the rest of the site writes about, so the image backs the claim.

Crop rules for `public/proof/sakethwiki.webp`:

1. Crop to the app window. Remove the strip of other windows on the left edge and the macOS menu bar.
2. Keep the tab bar, the question, the first answer paragraph, and the citation chips.
3. Export at 800 px wide or less, 100 kB or less.

The alternatives, and why they lost:

- **Browse** shows breadth (211 pages, tags, a maturity filter). Its list includes a "Factorymind Decision Layer" page, and FactoryMind stays off application materials. A crop above that row would work as a fallback.
- **Revise** shows spaced recall, but its question is about carbon neutrality, which does not match the card's claim.
- **Capture** shows an empty queue, which proves little.

One risk with Chat: the answer cites `[[phase-2-text-to-vector-embeddings]]` for a claim about pricing, which looks like a weak citation. At card size nobody can read it. If a reader zooms in, it is visible. Retaking the screenshot with a cleaner answer removes the risk.

**Card 1 scope list (supplied 2026-10-27).** Saketh listed the full build scope for the production RAG chat system:

1. LLM-as-judge evaluation pipeline.
2. Observability and dashboards.
3. Role-based filtering on reports.
4. KPI definitions.
5. ETL pipelines, including AWS Glue jobs.
6. Guardrails.
7. Red-team testing of the application.
8. Table access through IAM roles and OAuth.
9. An organization flag built from a ServiceNow access rule. Reports and KPIs filter on it. The development team also used it to switch the prompt library per organization.
10. Case-creation and live-chat functions.

The card can hold only one line of this. The full list belongs in the case study and the Experience highlights. Items 5 to 10 are not on the published résumé, and the case study names neither guardrails nor red-team testing. Two follow-ups come from this, both outside this change:

- Add the scope to `enterprise-ai-quality.md` and `experience.ts`, in generic terms. Name no internal system, team, or organization (copy rule 5).
- Add the same items to the base résumé, so the site and the PDF agree (ADR-022).

**Does this supersede ADR-017?** ADR-017 (the bento fold) is still Proposed and was never built. These cards solve the same "no evidence in the first viewport" problem at a smaller size. The recommendation is to mark ADR-017's hero part as superseded by ADR-031, and keep its token and motion ideas (ADR-018, ADR-019) open. Saketh decides.

**Out of scope here.** The earlier review listed three more items. None of them is in this change. Each needs its own decision.

1. Lead the featured cards with the enterprise case study.
2. Shorten the featured cards.
3. Add one personal line to the hero.

---

## Writing page merge (ADR-034, proposed 2026-11-05)

### Visual Level

```mermaid
flowchart TD
    A[Reader opens Writing] --> B[Read the kind from the address]
    B --> C[Filter published notes by kind]
    C --> D[Group one project's notes as a series]
    D --> E[List the cards]
    F[Reader opens old Research link] --> G[Redirect to Writing with kind research]
    G --> B
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef changed fill:#fff3cd,stroke:#8a6d00,color:#111
    class B,C,D new
    class F,G changed
```

*Caption: green is new: the filter and the series grouping on one page. Amber is changed: the old Research route now redirects.*

**Complexity tier:** single-process tool. This is a static site with client-side routes. The change touches one page component, one route table and one nav list. A higher tier is not needed.

**What changes.** Today `Collection.tsx` takes a `type` prop (`writing`, `research`, `notes`). Two routes use it. After this change the `/writing` route reads one query value, `kind`, with `useSearchParams`. The component filters `publications` by that value. It always groups series, not only in the research view. `PortfolioShell.tsx` drops the Research link and the `hasPublishedResearch` check. `/research` becomes a `Navigate` redirect. A redirect is a route that sends the browser to another route at once. Article routes stay at `/writing/:slug`.

**Boundaries.** `portfolio.ts` stays the one source of truth. The component derives the chips from `PublicationItem['kind']`. It does not keep its own list of kinds.

**Contradictions found, not fixed:**

- The `series` comment in `portfolio.ts` says notes are "grouped under it on /research". It becomes untrue. The ADR fixes the comment.
- The `/notes` route and the `notes` entry in `descriptions` match no content. `Collection` filters them to an empty list. I propose to remove both. Saketh decides.
- The "Information architecture" section earlier in this file still lists Research as a nav item. This section supersedes it for nav.

---

## Trim home and Work (ADR-035 to 037, proposed 2026-11-05)

### Visual Level

```mermaid
flowchart TD
    A[Home data] --> B[3 proof cards]
    A --> C[Activity without benchmark entries]
    A --> D[Shorter hero text]
    E[Work data] --> F[Header without counts]
    E --> G[Two groups folded]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    class B,C,D,F,G new
```

*Caption: green marks every step that changes. All inputs are static data in `portfolio.ts` and `proof.ts`.*

**Complexity tier:** single-process tool. This change moves text and filters data. No component, route or dependency is added.

**Touched parts:** `Index.tsx` (hero text, activity filter), `proof.ts` (one card removed), `portfolio.ts` (`series` on activity, `noteCounts` trimmed), `Work.tsx` (header, `<details>`), `index.css` (summary style).

**Contradictions found, not fixed:**

- ADR-032 says `heroProof` holds 3 cards or fewer. The code returns 4. ADR-035 fixes the code.
- The "Information architecture" section earlier in this file still lists "Recent publications (3 items)" on Home. This section supersedes it.

## Article reading aids and diagrams (ADR-042 to 046, proposed 2026-11-17)

### Visual Level

```mermaid
flowchart TD
    A[Read the Markdown file] --> B[Parse it once]
    B --> C[Add ids and anchors to headings]
    B --> D[List the headings]
    B --> E[Count the reading minutes]
    D --> F[Show the contents list]
    E --> G[Show minutes in the header]
    H[Read the series order] --> I[Pick the end-of-article links]
    J[Draw SVG figures by hand] --> K[Place them in the Markdown]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    class B,C,D,E,F,G,H,I,J,K new
```

*Caption: green marks every new step. The Markdown file and the page shell exist today. The full flow, with failure paths, is in [adr-042-046-article-reading-aids.html](docs/visuals/adr-042-046-article-reading-aids.html).*

**Complexity tier: single-process tool.** The site is a static page that runs in the browser. It has no server and no database. This change adds one pure function (a function with no side effects), one component, some CSS and a few SVG files. No smaller tier fits a React app. No larger tier is needed.

**Why this change exists.** Each article has 1,500 to 2,000 words and 7 or more headings. A reader cannot see the outline, cannot link to a section and meets a dead end at the last line. On a 375 px phone, the header fills the first screen. These are reading problems, not content problems.

**How the pieces fit.** `marked` turns Markdown into HTML. It already walks every heading while it does this. So the same pass can add an `id` to each heading, collect the headings into a list and count the words. This is cheaper and safer than searching the finished HTML in the browser, because the page and the list then always come from one parse.

A heading `id` is the name a link can point to. Here the plain form `#section` does not work. The site uses `HashRouter`, which stores the page route after the `#`. A link to `#section` would be read as a route. So a section link carries the route and a query value: `#/writing/<slug>?section=<id>`. The page scrolls to the heading after the body renders (ADR-043).

**Data flow.**

```text
src/content/<slug>.md
        |  loadBody()                       (exists today)
        v
prepareArticle(markdown, basePath)          (new, src/lib/article.ts)
        |--> html       (headings carry ids and anchor links)
        |--> headings   [{ id, text, level }]
        |--> minutes    (whole minutes, 1 or more)
        v
Article.tsx --> header (minutes, folded focus line on phone)
            --> ArticleContents (side list or folded list)
            --> body + progress bar
            --> EndLinks (writing only; reads series order from portfolio.ts)
```

*Caption: one parse feeds the header, the contents list and the body.*

**Parts and what changes.**

| Part | Change |
|---|---|
| `src/lib/article.ts` | New. `prepareArticle`. No alias imports, so `node --test` can load it. |
| `src/pages/Article.tsx` | Calls `prepareArticle`. Scrolls to `?section=`. Renders the new parts. |
| `src/components/ArticleContents.tsx` | New. Sticky list on wide screens, `<details>` list on narrow ones. |
| `src/data/portfolio.ts` | New `endLinks(slug)` helper. No new field on any record. |
| `src/index.css` | Progress bar, contents list, anchor link, phone header, table edge fade. |
| `public/diagrams/*.svg` | New hand-drawn figures. First batch is listed in ADR-046. |
| `src/content/*.md` | Only the notes that get a figure. Each adds one `<figure>` block. |

**Not touched:** routes, `Collection.tsx`, the Work and Experience page layouts, and the résumé.

**Contradictions found, not fixed:**

- The "Long-form content contract" in `api.md` says the nav includes a Research link. `PortfolioShell.tsx` has no Research link, and `App.tsx` redirects `/research` to `/writing?kind=research`. ADR-034 explains this. The old line in `api.md` is stale.
- The same section gives an entry-bundle budget of about 107.7 kB gzipped. I did not re-measure it. I saw only raw sizes: the entry script is 365 KB.
- `Navigation.tsx`, `ParticleBackground.tsx`, `ProductionWork.tsx` and other old components are not imported by any page. `Navigation.tsx` still holds a "J&J Production" label. It is not shipped, so it is not public. This change does not touch it.

### Open questions

1. **Reading speed.** I propose 230 words per minute. This is my assumption, not from a source. The label says "about N min read".
2. **Contents threshold.** I propose to show the list when a page has 3 or more `h2` headings. Case studies and experience pages share the same component.
3. **Current-section highlight.** The list will not highlight the section you are in. That needs an `IntersectionObserver` (a browser API that reports when an element enters the view). I left it out of the first version. Do you want it?
4. **End links.** I propose them on notes only, not on case studies. Confirm.
5. **Diagrams.** Which notes get the first figures? I chose three from titles only. I have not yet read those notes in full.
6. **Progress bar support.** It uses a CSS scroll-driven animation. I believe Chromium and recent Safari support it and Firefox may not by default. I will check before shipping. Where it is absent, the bar is simply missing.
7. **Path routing.** Replacing `HashRouter` is a separate decision. This change works within it.

---

# Change 2026-11-19: real page addresses, search metadata, and a better Writing page (ADR-047 to ADR-050)

Status: revision 2, after an independent review (see "Review 1" at the end of this section). Draft for Saketh's review. No code is written yet.

## Visual Level

```mermaid
flowchart TD
    A[Vite builds the app] --> B[Plugin lists every route from the data files]
    B --> C{Every route has its Markdown file and a short description?}
    C -- no --> K[Fail the build, keep the old site]
    C -- yes --> D[Write head tags for each route]
    D --> E[Write one HTML file per route]
    E --> F[Write sitemap.xml and 404.html with noindex]
    F --> G{Does every route have a file?}
    G -- no --> K
    G -- yes --> J[Upload to GitHub Pages]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef old fill:#e9ecef,stroke:#6c757d,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,C,D,E,F,G new
    class A,J old
    class K fail
```

*Caption: grey exists today, green is new, red is the failure path. Today the build stops at step A and every route shares one HTML file. This revision writes head tags only. The note text stays out of the static files (ADR-047, option C). Explainer: [adr-047-050-paths-metadata-writing.html](docs/visuals/adr-047-050-paths-metadata-writing.html).*

## Complexity tier

**Single-process tool.** The site stays a static React app. One small Vite plugin runs once at the end of `vite build`. It reads the data files and checks the Markdown notes. It writes files into `dist/`. It has no server, no queue and no database.

A higher tier exists: a full server-side rendering framework such as Next.js or `vite-react-ssg`. The problem does not need it. The site has 54 data records and no per-user content. A plugin that writes static head tags is far less work. Google runs JavaScript, so it can still read the page body. This draft proposes the smaller tier.

## Why this change

A search engine drops everything after `#` in an address. The site uses `HashRouter`. So every note has the same address to a crawler: the home page. Search cannot list the 32 notes as separate pages. A link preview on LinkedIn also shows the home page card for every note (see the open question already recorded above on per-article previews). `https://sakethv7.github.io/sakethai-portfoliogen/sitemap.xml` returns 404 today. Every page has the same `<title>`.

ADR-007 kept `HashRouter` "unless the deployment target is changed and configured for SPA rewrites". ADR-043 listed path routing as "a separate, larger decision". This change is that decision.

## Today and target

| | Today | Target |
|---|---|---|
| Address of a note | `/#/writing/<slug>` | `/writing/<slug>/` |
| HTML files in `dist/` | 1 (`index.html`) | 1 per route, plus `404.html` |
| `<title>` and description | Same on every page | Per page, from the data files |
| Crawler sees note text | No | Yes, inside the root element |
| Sitemap | None | `sitemap.xml`, listed in `robots.txt` |
| Router | `HashRouter` | `BrowserRouter` with `basename` set to the Vite base path |

GitHub Pages serves a file for `/writing/<slug>/` when `writing/<slug>/index.html` exists. For an unknown path it serves `404.html` with HTTP status 404. We set `404.html` to a copy of `index.html`. React then shows the existing Not found page, and the status code is correct. No redirect trick is needed, because every known route has its own file.

## Data flow

1. `vite build` writes `dist/index.html` and the JavaScript and CSS files, as today.
2. The plugin loads `src/data/portfolio.ts` and `src/data/experience.ts` through Vite's own module loader. It does not load `src/data/proof.ts`, which reads `import.meta.env.DEV`. It builds the route list: `/`, `/work/`, `/experience/`, `/writing/`, `/resume/`, `/research/`, one route per work item with a `caseStudy`, one per experience study, and one per record with `status: 'Published'`. Planned and in-progress records get no route.
3. For each route it copies `dist/index.html` and replaces the head tags (title, description, canonical, `og:*`, `twitter:*`).
4. It checks that each route that has a Markdown body (notes, case studies, experience studies) has its file in `src/content/`. A missing file is an error.
5. It writes `sitemap.xml`, adds a `Sitemap:` line to `robots.txt`, and writes `404.html` as a copy of `index.html` with `<meta name="robots" content="noindex">`.
6. It checks that every route has a file. If one is missing, it fails the build.

The static files hold head tags only. The body of a note still comes from React. This was a review change: see ADR-047, option C, and "Deferred" below.

## Boundaries

The plugin reads only files in the repo. It never calls the network. The React app does not know the plugin exists. The one contract between them is the data files (`api.md`). The plugin takes the base path from the Vite config, so `vite build` and `vite build --mode development` both give correct paths.

## Old links

People have shared `/#/writing/<slug>` links. A small inline script in `index.html` runs before React. If the address has a hash that starts with `#/`, it calls `history.replaceState` to the matching real path. The old links keep working in a browser. A search engine never sees them, because it ignores the hash.

**Links inside notes.** 28 note files contain links such as `](#/writing/<slug>)`. The heading links built by `src/lib/article.ts` also start with `#`. Under `BrowserRouter` such a link only changes the hash and does not change the page. The inline script runs once at load, not on a click. So two changes are part of this work: the Markdown renderer rewrites `#/<path>` to `<base><path>/`, and a click handler on the note body sends same-site links to the router (`navigate()`), so there is no full page reload. A test checks that no `#/` remains in rendered note HTML. The stale `HashRouter` comments in `App.tsx` and `article.ts` are updated in the same change.

## The Writing page (ADR-049)

- Series chapters keep their own tags, and the chapter rows show them.
- A tag becomes a link to `/writing/?tag=<name>`, with the name URL-encoded (`encodeURIComponent`), because tags such as "CI/CD" and "Web Bot Auth" hold slashes and spaces. The list filters to notes with that tag. This sits beside the existing `?kind=` filter. The two filters combine. While a tag filter is active, series cards are not shown. Each matching note, including a series chapter, shows as its own card.
- A "Start here" row shows up to three pinned notes above the list. A note is pinned when its record has a `pin` number.

## Copy (ADR-050)

For the pinned notes, the `plain` sentence states the result. Saketh approves each sentence. CLAUDE.md copy rule 3 applies: a number appears only if Saketh confirmed it.

## Deployment shape

The GitHub Actions workflow already runs `npm run build`. The plugin runs inside that build, so the workflow file does not change. No new dependency is added. If the plugin fails, the workflow stops before upload, and the old site stays live.

## Unchanged

Visual design, the tag pills, the reading aids (ADR-042 to ADR-046), the `?section=` links, and the dark-only theme.

## Deferred: static note text

The first draft also put the rendered note text inside `<div id="root">`. The review found three problems. The note title and plain sentence come from React, so the static text had no H1. The static markup had no wrapper classes, so it showed unstyled. And `createRoot` clears `#root` while two lazy chunks load, so a reader would see a blank or half page, not only a short flash. The text helps only crawlers that do not run JavaScript, and Google runs it. So this revision leaves the note text out. If search data later shows a need, it becomes a new ADR with the exact markup and a no-flash plan.

## Open questions

1. **Vite plugin or a separate script.** This revision uses a Vite plugin (the `closeBundle` hook). That avoids a new dependency and a Node 22 upgrade. Risk: loading `portfolio.ts` through Vite's loader during the build needs a test on the first build. If it fails, fall back to a `tsx` script.
2. **Sitemap discovery.** Crawlers read `robots.txt` only at the host root, `https://sakethv7.github.io/robots.txt`. That file belongs to a different repo (the user site). The `Sitemap:` line in this site's `robots.txt` may be ignored. So send `sitemap.xml` to Google Search Console and Bing Webmaster Tools by hand. Saketh must do this.
3. **Trailing slash.** GitHub Pages normally sends a 301 from `/writing/<slug>` to `/writing/<slug>/` and keeps the query. Internal `<Link>` values have no trailing slash, and the canonical address has one. Both work. I have not tested the redirect on this host.
3. **Which three notes to pin.** Proposal: the System 1 guard note, "Calibrate the judge before you trust the score", and "Evaluating retrieval failures separately from generation failures". Saketh decides.
4. **Read time on list cards.** Resolved 2026-11-19: see the amendment to ADR-049.
5. **Light theme.** Not in this change. It needs new color tokens and a check of every page, so it needs its own ADR. Say so if you want it next.
6. **Share image.** One `og-image.png` (1200 by 630) serves every page. A per-note image is a separate change. I have not yet looked at whether the current image is a good preview.
7. **Code against docs.** `architecture.md` line 410 says per-article previews need real paths or pre-rendered HTML. This change does both. After it ships, that paragraph must change.

## Review 1 (2026-11-19)

An independent reviewer read the first draft against the code. Findings and what changed:

| # | Finding | Change |
|---|---|---|
| 1 | In-note `#/` links and heading links break under `BrowserRouter` | Link rewrite, click handler and a test added (see "Old links") |
| 2 | Static note body had no H1 and no styles | Static body removed (see "Deferred") |
| 3 | The load flash is worse than a moment | Same removal |
| 4 | `/research` has no file, so it returns 404 before the redirect | `/research/` added to the route table |
| 5 | The `Sitemap:` line may be ignored | Open question 2, manual submit |
| 6 | Trailing slash behavior untested | Open question 3 |
| 7 | Route table did not match code (`caseStudy`, Markdown checks, 404 `noindex`, base path, `proof.ts`, Planned items) | Route table, plugin loading and checks fixed |
| 8 | Tag edge cases: encoding, series cards, pinned chapters, counts | Fixed in ADR-049 and Path 5. Counts are now 97 pills on 32 notes, 47 different tags. |
| 9 | Rules: explainer missing paths, ADR-007 still Accepted, word count | Explainer text fixed. ADR-007 marked superseded. ADR-050 sentence is 24 words. |
| 10 | A simpler path exists: head-only files, no `tsx` | Adopted |
| 11 | Prose too dense in places | Several sentences split |

Not checked by the reviewer, and not checked by me: GitHub Pages redirect and 404 behavior on this exact host. Both must be tested after the first deploy.

## Light and dark theme (ADR-051, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[index.html with inline script] --> B[Script sets theme class on html]
    B --> C[CSS tokens in root or dark block]
    C --> D[Components read tokens]
    E[ThemeProvider reads same class] --> F[Header toggle]
    F --> G{Can storage save the choice?}
    G -- yes --> H[Save choice and swap class]
    G -- no --> I[Swap class for this visit only]
    H --> C
    I --> C
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class A,B,C,E,F,G,H new
    class I fail
```

*Caption: green is new or changed, red is the failure path. The pages, the tokens and the components exist today. The script, the provider, the toggle and the light token values are new.*

**Complexity tier: single script (a static site).** The theme is a client-side display state. It needs no service, no server and no build step beyond today's. A higher tier would add nothing, so I did not propose one.

**What a token is.** A token is a named CSS variable such as `--background`. Each component says "use `--background`" and does not say which color. The page can then swap every color by changing the variable values. This site already works this way. Almost every color in `src/index.css` is a token. That is why the change is small.

**How the switch works.** The page root (`<html>`) holds a class. No class, or `light`, means the light values in `:root` apply. The class `dark` means the values in the `.dark` block apply. The browser repaints every token user at once. The inline script sets the class before the first paint. `next-themes` then takes over the class when React starts. Both use the storage key `theme`, so they agree.

**Why the inline script is needed.** React starts after the browser has already painted the HTML. Without the script, a dark-mode reader would see a light page for a moment, then a dark page. This is a flash of the wrong theme. The script runs first, so the first paint is correct.

**Parts touched.**

| Part | Change |
|---|---|
| `src/index.css` | Move current values to `.dark`. Add light values to `:root`. Add `color-scheme` to each. |
| `index.html` | Add the inline script. All 43 route files copy it (ADR-047). |
| `src/App.tsx` | Wrap the app in `ThemeProvider`. |
| `src/components/ThemeToggle.tsx` | New. One button. |
| `src/components/Navigation.tsx` | Render the toggle in the header. |
| `src/components/ui/sonner.tsx` | No change. It already reads the `next-themes` value. |
| `tests/` | New contrast test over both token sets. |

**Parts not touched, and why.** `public/diagrams/*.svg` (17 files) keep their own dark fills. They load as images, so page CSS cannot reach them. `public/og-image.png` stays dark. A share preview cannot follow a reader's theme. `ParticleBackground.tsx` has three fixed colors, but no file imports it, so it does not run.

**Code against docs.** `architecture.md` line 945 (open question 5 of ADR-047 to 050) says light theme needs its own ADR. This section and ADR-051 answer it. After the change ships, update that line.

### Open questions (ADR-051)

1. **Default theme.** Resolved 2026-11-19: follow the system. A reader on a light computer sees light.
2. **Diagrams on a light page.** Proposal: leave all 17 dark. Alternative: redraw them with a media query inside each SVG (follows the system only, not the toggle) or inline them so tokens apply (large change, its own ADR). Saketh decides.
3. **Code blocks.** `.article-body pre` uses `--secondary` as its background. In the light theme that turns light. Proposal: add fixed `--code-*` tokens so code blocks stay dark in both themes. I have not checked whether notes use syntax colors.
4. **Light palette.** The values in `api.md` are my proposal. They are targets for the contrast test, not a finished design. Saketh should look at them in the browser before approval of the build.
5. **`theme-color` meta and the share image.** Not in this change. Both stay as they are.
6. **Pre-render check.** I have not confirmed that the route-file plugin copies the inline script into every file. The build test must check one route file.
7. **Mobile header.** At 375 px the header is a three-column grid. I have not checked whether a toggle fits without a sideways scroll.

## Home page thread (ADR-053 to ADR-058, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Hero: role, now, next] --> B[Stack ladder: six layers]
    A --> C[Three proof cards: data, security finding, app]
    C --> D[Experience row: role scope]
    D --> E[Featured: GEO, SakethWiki, Lekhni with diagrams]
    E --> F[GEO results block from FINDINGS.md]
    F --> G[Research: three evaluation notes]
    G --> H[Contact]
    I[Shipped list] --> J{Still on home?}
    J -- no --> K[Removed from home, data kept]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class A,B,C,D,E,F,G new
    class K fail
```

*Caption: green is new or changed. Red is the section that leaves the home page. Contact exists today and does not change. The full page with today's steps and each failure path is in [adr-053-058-home-thread.html](docs/visuals/adr-053-058-home-thread.html).*

**Complexity tier: single script (a static site).** This is a copy and layout change on one page. All content comes from static TypeScript records at build time. It needs no server, no fetch and no new build step. A higher tier would add nothing.

**Why this change.** The home page lists true facts but no thread. Saketh set the thread on 2026-11-19. Now, he finds why AI fails, as a data engineer and data scientist. Next, he goes down the stack. He applies for AI evaluation and data roles, so "now" leads. The ADRs in `adr.md` hold each decision and what it gives up.

**What "one fact, one place" means.** Each fact on the page has one section that owns it. Other sections show a different fact. Today "140,000 employees" shows in the hero, a proof card and the experience row. After the change it shows in the hero only. The table in ADR-055 lists the owner of each fact.

**What the stack ladder is.** It is an ordered list of six layers, from the product a user sees down to hardware. Each layer names Saketh's work at that layer and links to its proof. The top layer is marked "depth today". The bottom layer is marked "learning" and has no link. It replaces the eight topic pills. It is HTML, not an image, so the links work by keyboard and the colors follow the theme.

**Parts touched.**

| Part | Change |
|---|---|
| `src/pages/Index.tsx` | New hero copy. Ladder in place of pills. Experience row sentence. Card layout. Research selection. Shipped list removed. |
| `src/data/proof.ts` | New proof card copy. New `stackLadder` records. |
| `src/data/portfolio.ts` | `featured` moves from SDLC to Lekhni. New optional `diagram`, `proofLink` and `results` fields on three work records. Lekhni gains the public repository link. New SakethWiki and Lekhni plain lines. GEO scope line. |
| `src/components/PortfolioShell.tsx` | Footer line. |
| `src/hooks/usePageTitle.ts`, `index.html` | Home title and share tags (open question 1, resolved yes). |
| `src/index.css` | Ladder, thumbnail and results block styles. Tag row and index styles leave the home cards. |
| `tests/` | Three files change to assert the new copy. One new test checks ladder links and featured card fields. |

**Parts not touched.** The Work, Experience and Writing pages. The `activity` data. The diagrams in `public/diagrams/`, which load as images at their current size. The contact section.

**Code against docs.** ADR-039 sets the "Applied AI Systems Engineer" eyebrow, and `logic_flow.md` "Home render path" step 1 describes it. ADR-035 (amended) and `logic_flow.md` "Home Research selection" name e-means and two GEO chapters. After approval, mark those parts superseded in place.

### Open questions (ADR-053 to ADR-058)

See the open questions at the end of the ADR-053 to ADR-058 block in `adr.md`. They cover six items:

1. The page title.
2. Dark thumbnails on a light page.
3. The Models rung link.
4. The Lekhni link label.
5. The superseded parts of ADR-035 and ADR-039.
6. The test updates.

## Stack chips on home cards (ADR-059, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Note or repo names a tool] --> B[Author adds it to the stack list]
    B --> C[Home card draws the chips]
    C --> D{Does the list break the 6 or 40 limit?}
    D -- yes --> E[Test fails before the build ships]
    D -- no --> F[Ship]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class B,C,D,F new
    class E fail
```

*Caption: green is new. Red is the failure path. The notes exist today.*

**Complexity tier: single script (a static site).** One optional field on two record types and one row of chips. No new step at build or run time.

**Parts touched.** `src/data/portfolio.ts` (field and six lists), `src/pages/Index.tsx` (chip row on featured and research cards), `src/index.css` (chip style), `tests/home-thread.test.mjs` (limits). The `/work` and `/writing` pages do not change.

## Work page: curated, then archive (ADR-060 to ADR-062, proposed 2026-11-19)

### Visual Level

```mermaid
flowchart TD
    A[Work header: five projects, then the rest] --> B[Five selected cards]
    B --> C[GEO card links to Seven findings]
    C --> D[GEO case study section: seven findings]
    B --> E[Compact archive in three groups]
    E --> F[GitHub repositories link]
    G[Commit chart] --> H{Still on the page?}
    H -- no --> I[Removed with its data file and script]
    classDef new fill:#d4edda,stroke:#2d6a3e,color:#111
    classDef fail fill:#f8d7da,stroke:#842029,color:#111
    class A,B,C,D,E new
    class I fail
```

*Caption: green is new or changed. Red is the part that leaves. The GitHub repositories link exists today and does not change. The full page with each failure path is in [adr-060-062-work-page.html](docs/visuals/adr-060-062-work-page.html).*

**Complexity tier: single script (a static site).** All data is static records. The change is layout, copy and one Markdown section. No server, fetch or build step is added. One build-time script is removed.

**What "curated, then archive" means.** The top of the page holds a short, fixed list of projects, chosen by hand. These are the ones that back the claim on the home page. They get full cards. Every other project stays on the page as one line. Nothing is hidden behind a fold.

**Parts touched.**

| Part | Change |
|---|---|
| `src/pages/Work.tsx` | Selected list and full cards. Compact archive. No folds. No commit chart. |
| `src/data/portfolio.ts` | RAG Mini and SDLC get label, diagram and tools. New RAG Mini and SDLC plain lines. RoastRank and AI digest change group. "Creative builds" becomes "Automations & creative builds". Three ML records become `ml-fundamentals` with a `repos` list. SakethWiki date. LeetCode Coach line. GEO `proofLink` points on site. |
| `src/content/geo-agent-bench-overview.md` | New "Seven findings" section. |
| `src/pages/Index.tsx` | The results block title links on site. |
| `scripts/routes.ts` | New `/work/` description. |
| `src/index.css` | Selected card and archive line styles. Fold and chart styles go. |
| Deleted | `src/components/CommitChart.tsx`, `src/data/commits.ts`, `scripts/update-commits.sh` |
| `tests/` | A new test for the selected list, the section id and the merged record. |

**Shared pieces.** The selected cards reuse the home card parts: the thumbnail, the tool chips and the links row. They are not a second design. If both pages need the same card, the card moves into one component in `src/components/`.

**Code against docs.** ADR-037 folds two groups and keeps counts off the header. This change removes the folds. After approval, mark that part of ADR-037 superseded in place. The `/work/` description in `scripts/routes.ts` makes the same false claim as the header. This change fixes both.

### Open questions (ADR-060 to ADR-062)

See the open questions at the end of the ADR-060 to ADR-062 block in `adr.md`. They cover RoastRank, Job Tracker, the Render demo and the SDLC tool list.

## DigUp experiment: one note, three views (ADR-066, proposed 2026-11-25)

### Visual Level

```mermaid
flowchart TD
    A[Reader opens the DigUp note] --> B[Read the view from the address hash]
    B --> C{Is the hash public, case-study or technical?}
    C -- no --> D[Use the public view and rewrite the hash]
    C -- yes --> E[Load that view's Markdown file]
    D --> E
    E --> F{Was the file found?}
    F -- no --> G[Show the Not found page]
    F -- yes --> H[Show the article, contents and reading time for this view]
    H --> I[Reader clicks another tab]
    I --> B
    J[Build runs the privacy test] --> K{Any private word in a note file or the built output?}
    K -- yes --> L[Fail the build and do not deploy]

    classDef old fill:#e5e5e5,stroke:#777,color:#222
    classDef new fill:#cfe3ff,stroke:#2a62b8,color:#10264d
    classDef fail fill:#ffd6d6,stroke:#b82a2a,color:#4d1010
    class A,H old
    class B,C,E,F,I,J,K new
    class D,G,L fail
```

Caption: Grey exists today: opening a note and showing its article. Blue is new: reading the hash, loading one of three files, switching tabs, and the privacy test. Red is a failure path. Level 3 explainer: [adr-066-digup-three-views.html](docs/visuals/adr-066-digup-three-views.html).

### What this adds

The Writing page already shows one note per Markdown file. This change adds one note whose record has three views. Each view has its own Markdown file. The page loads only the file for the active view. The hash in the address picks the view, so each view is a bookmark: `/writing/digup-parse-experiment/#public`, `#case-study` and `#technical`.

A **hash** is the part of a web address after `#`. A browser does not send it to the server, and it does not reload the page when it changes. That makes it a good switch for a static site with no server. The router in `App.tsx` does not use the hash, and the contents list uses `?section=` for headings (ADR-043). So the hash is free.

### Complexity tier

**Single-process static tool, unchanged.** No server, no CMS, no new library. The change adds one optional field to a publication record, one small tab component, and three content files. The smaller change would be three separate notes with links between them. That change adds no code. It does not meet the request for one page, so I chose the larger one and say so here.

### Why separate files and not a CSS filter

A single file with three sections hidden by CSS would ship all three in the page. Today all three views are safe for the public, so that would work. But it makes safety depend on every future edit. With three files, the browser fetches only the file for the active view, and a test scans every file. A view is also a reading unit: it gets its own reading time and its own contents list.

### Boundaries

- Every file is written for the public site. The technical view uses artifact ids, not the names of private files, and it holds no local paths.
- The DigUp evidence repo is local and holds excerpts of private files. The note must not link it. It links the trimmed public copy instead (changed 2026-11-27).
- The note is a Research note, dated 2026-11-25. It lists once in Writing, with the public view's plain sentence.
- The static route file for the page uses the public view for its title and description. Search engines see one URL, so they see the public view only.

### Open questions (ADR-066)

See the open questions at the end of the ADR-066 block in `adr.md`.

## Article text in the page file (ADR-067, proposed 2026-11-30)

## Visual Level

```mermaid
flowchart TD
    A[Build the site] --> B[Write one HTML file for each route]
    B --> C{Does the route have a note file?}
    C -- no --> D[Keep the empty page as today]
    C -- yes --> E[Turn the note into HTML]
    E --> F{Did it work?}
    F -- no --> G[Stop the build and keep the live site]
    F -- yes --> H[Put the title and article inside the page file]
    H --> I[Browser loads the file]
    I --> J[React replaces the text with the full page]
    classDef new fill:#dbeafe,stroke:#2563eb,color:#111827
    classDef fail fill:#fee2e2,stroke:#dc2626,color:#111827
    class E,F,H new
    class G fail
```

Blue is new. Red is the failure path, and grey exists today.

### Problem

Each page file has a title and a description, but its body is empty. The article appears only after the browser runs JavaScript. On 2026-11-30 I fetched five live pages without JavaScript. None had readable body text. A tool that does not run JavaScript gets no article.

In an earlier test of Claude's API fetch tool, facts that needed JavaScript were missed in 10 of 10 runs. The same facts in the first page file were found in 10 of 10. This is one tool. It says nothing about search ranking or citation.

### Complexity tier

Static site with a build script. This change adds one step to the build script that exists. It adds no server, service or new package.

**Prerendering** means that the build writes page content into the HTML file ahead of time. **Server rendering with hydration** is a larger form: React builds the page on the server, then attaches to that HTML in the browser. This proposal does not need it.

### Components

| Part | Today | Change |
|---|---|---|
| `src/lib/article.ts` | Turns Markdown into HTML in the browser | The build also calls it |
| `scripts/routes.ts` | Writes head tags | Gets one function that puts HTML inside the root element |
| `scripts/routeFilesPlugin.ts` | Writes route files | Reads the note file for routes that have one |
| `src/main.tsx` | `createRoot(...).render` | No change. React replaces the contents of the root element |

### Out of scope

The home, Work list, Writing list, Experience list and résumé pages stay as they are. Structured data and `llms.txt` are also out. I have no evidence yet that either helps this site.

### Open questions

1. A visitor may see plain article text for a moment before React draws the full page. I have not measured how visible this is. Should the temporary text have simple styles, or none?
2. A note with three views has three files. The proposal puts only the public view in the page file. Is that enough?
3. Should the list pages get a plain list of links in a later change? Today a tool without JavaScript can find notes only through `sitemap.xml`.
4. `architecture.md` and the other design docs are at the repository root. The global rule says `docs/`. This change follows the project rule and updates them in place.
