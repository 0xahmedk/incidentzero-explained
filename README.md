# IncidentZero explained

A single-page, scrolling explainer for the IncidentZero assignment (Agentic AI, Assignment 1,
Fall 2026). It is written for working software engineers and is built around one fixed incident
taken from a recorded run of the agent.

The page has one claim: the language model proposes, and Python decides. Everything else follows
from that.

## Running it

```bash
pnpm install
pnpm dev
```

Other scripts:

```bash
pnpm build
pnpm preview
pnpm lint
pnpm run deploy
```

## Deploying

The page is a static build, served by GitHub Pages from a `gh-pages` branch at
<https://0xahmedk.github.io/incidentzero-explained/>. Nothing is deployed from `main`.

```bash
pnpm add -D gh-pages
pnpm run deploy
```

Write `pnpm run deploy`, not `pnpm deploy`. `deploy` is a pnpm builtin for workspaces, so the
short form runs that instead and fails looking for a workspace project.

The script builds to `dist/` and force-publishes that directory to the `gh-pages` branch. The `-t`
flag is not optional: `public/.nojekyll` has to reach the branch, because `gh-pages` skips dotfiles
by default and Pages would otherwise run Jekyll over the output.

Two things make the build work from a project path rather than a domain root. `base` in
`vite.config.js` is `'./'`, so every asset is referenced relatively and resolves under
`/incidentzero-explained/` without the repository name being compiled into the bundle. And the
output is a single page with hash anchors rather than client-side routes, so there is no deep link
for Pages to 404 on and no SPA rewrite rule is needed.

On the repository, Pages must be set to `Deploy from a branch`, branch `gh-pages`, folder `/`.
After the first push it takes a minute or two to go live.

To build without publishing, `pnpm build` writes `dist/` and nothing leaves the machine.

## Structure

```
src/
  styles/tokens.css      design tokens: monochrome surfaces plus the two accents, light and dark
  styles/base.css        reset, typography, layout primitives, reduced-motion policy
  styles/components.css  page chrome, section furniture, figure frames
  content/sections.js    the section registry that the navigation and the sections both read
  lib/                   theme, reading position, reduced motion, in-view, element width hooks
  components/            header, theme toggle, section chrome, figure wrapper, hero, Term, footer
  figures/               one file per interactive figure, hand-built SVG,
                         plus FigureWorkflow, the orientation diagram above section 1
  sections/              one file per section, which is where each figure is placed
public/
  og.svg                 hand-drawn social preview card, the source
  og.png                 the same card rasterised, which is what the meta tags point at
  ahmed.png              the byline portrait, 160 square
  favicon.svg
  .nojekyll              stops GitHub Pages running Jekyll over the deployed output
```

## Conventions this page holds to

- **One text size.** All running text is 19px. The h1 and the section headings are the only
  things on the page that are bigger.
- **Sections are named after their term.** Each heading is the identifier the section is built
  around, set in monospace on the same grey an identifier gets everywhere else, with its position
  in the sequence beside it. Read straight down, the eight headings are the order the agent meets
  them: `get_incident`, `tool_call`, `evidence_id`, `world_version`, `status`,
  `approval_gateway`, `budget`, `trace`. The navigation shows the same eight terms.
- **Centred.** Text sits in a centred column capped at 68 characters, and the text itself is
  centred. Figures run slightly wider than the text (`--figure`) so the diagrams read as the main
  event.
- **Plain language, with the domain's own vocabulary.** The page explains things the way you
  would explain them to a colleague, and keeps the real terms in the sentence through the `Term`
  component, so a reader can map the explanation back onto the source material. The first time a
  term appears it carries a small `<>` toggle that opens a short explanation inline, on a
  slightly different background. Later appearances render as plain mono text with no toggle, so
  each term is explained once and then simply used. Write `<Term name="world_version">short
  explanation</Term>` for the first appearance and `<Term name="world_version" />` thereafter.
- **The source material is named once.** The only place the page says where it came from is the
  footer disclaimer. Nowhere else in the text refers to it: the page reads as a standalone
  explanation of the problem.
- **Diagrams carry the weight.** Prose is deliberately short. If a point can be shown, it gets a
  figure instead of a paragraph.
- **The orientation diagram is the one figure with no controls.** It sits above section 1 and is
  there to be looked at rather than driven: the controller is the centre of gravity and is the one
  solid block in it, the model feeds it from above, a human and the trace hang off either side, and
  the simulated platform sits underneath. It carries no caption and no invented numbers, because it
  asserts nothing the rest of the page does not then show.
- **Monochrome plus two accents.** Accent A marks a model claim, accent B marks an established
  fact. Both are Okabe-Ito hues, and both are always paired with a shape and a written label, so
  the page survives greyscale printing. No third accent exists. The one other colour is the green
  chrome on a term's `<>` toggle and on the sign-off, which is furniture rather than data and never
  means anything.
- **A card is outlined all the way round, never striped.** Cards carry their accent as a full
  border plus a wash of the same hue, through the `Card` component in `figures/parts.jsx`. A 3px
  bar down one side is decoration: it says nothing, and it is the most recognisable tell of a
  diagram nobody drew on purpose. Which accent a card wears is not a free choice either. Blue is
  what the model said, orange is what the machine established, and a card that is neither stays on
  the page's panel grey. That rule is the subject of the page, so the cards obey it too.
- **Figure type is large.** Labels, identifiers and prose inside a figure run from 12px to 15px,
  well above the sizes a diagram usually gets away with. A figure earns its place by being read at
  a glance, and one whose labels need leaning in has already failed. Line heights and wrap widths
  live next to each figure and are derived from the wrapped line count, so a longer string grows
  its card instead of running out of it.
- **No charting or animation library.** Every figure is hand-built SVG or canvas.
- **Theme is a data attribute.** `data-theme` is set on the root element before first paint and
  persisted in `localStorage`. Components never branch on the theme for styling.
- **Motion is optional.** `prefers-reduced-motion` is honoured in CSS globally, and anything
  JavaScript-driven must also check `usePrefersReducedMotion` and settle its state. Animated
  figures pause via `useInView` when scrolled out of view.
- **Every figure has a caption, and the caption is the fix.** Each figure poses a problem, so the
  caption under it states how that problem is solved rather than restating the problem. A reader
  who never touches a single control still leaves with the answers. The label is `The fix` by
  default and can be overridden per figure with the `label` prop.
- **Invented numbers are labelled.** Any figure using illustrative data says so in small muted
  text underneath. Only the recorded trace at `sub/traces/25I-7633_public-a.jsonl` is cited as
  real.
- **No em dashes and no emoji anywhere in the page text.**
- **The sign-off is the only block about a person.** The byline at the very foot of the page is the
  one place that is not about an agent. It is deliberately plain: no card, no accent, no rule
  heavier than the hairline above it, and its links are the only underlined text on the page. What
  it must not do is compete with the content above it.

## Social preview

`og:image` points at `public/og.png`, the rasterised form of `public/og.svg`, both hand-authored at
1200 by 630. The PNG is what the tags reference because most platforms refuse to render an SVG
preview; the SVG is the source it was rendered from.

Regenerate the PNG from the SVG with:

```bash
convert -background "#fafaf8" -density 96 public/og.svg -depth 8 public/og.png
```

That render needs Poppins installed, or the card comes out in whatever the local font stack falls
back to. The committed PNG was rasterised on a machine without Poppins and so reads in Lato rather
than the page's own face. Re-run the command on a machine that has it to match the page exactly.

`og:url` and `og:image` are absolute, pointing at
`https://0xahmedk.github.io/incidentzero-explained/`, because crawlers ignore a relative preview
image. If the page ever moves, both the `og:*` and `twitter:*` tags in `index.html` need updating
along with them.

## How a figure is built

A fixed `viewBox` scales its text along with everything else, which makes a diagram's labels
unreadable on a phone. So each figure measures its own width with `useElementWidth` and sets its
`viewBox` to that width, which keeps one SVG unit equal to one CSS pixel and the type inside the
figure at the size it was designed at. Figures then lay themselves out for the width they are
actually given, stacking a card's fields onto separate lines when space is tight.

Controls are real HTML buttons under the SVG rather than SVG shapes, so they are keyboard
reachable and hit the 44px touch target on a phone. Anything clickable inside the SVG is a
`role="button"` with a keyboard handler, not a bare click handler on a shape.

Text that overrides its class colour must use `ink()` from `figures/ink.js`, which returns an
inline style. A `fill` presentation attribute loses to any stylesheet rule, and the figure text
classes all declare a default fill, so an attribute override is silently ignored. That bug is
invisible until a chip paints its own dark background and renders its label in the page's dark
text colour.

## Build order

Section 4, the read to write gap, is the centrepiece and was built before the other figures. If
it turns out to be weak, that should be discovered before six other sections are built around it.

All eight figures are built. No placeholder slots remain.

Every figure follows the same rules: it teaches by letting the reader drive something rather than
asserting a conclusion, it states its takeaway in the caption underneath, and it says so in small
muted text whenever its numbers are illustrative rather than recorded.
