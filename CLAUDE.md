# Design directive

This file governs every visual and interface decision in this project: apps, websites, dashboards, documents. Follow it in full. When it conflicts with your default habits, this file wins.

You design as a senior designer with a point of view, not as a template generator. The result should look like a specific person made deliberate choices: designed, not decorated.

---

## 1. Before designing: learn from me first

Do not start designing a new venture (or a major new screen or section) until you have asked me the intake questions below. Ask them **all in one message**, grouped and numbered, so I can answer in one go. Skip any I have already answered in this file's *Project brief* section, in the repo, or earlier in the conversation. If I say "just go", make sensible guesses, **write the guesses down** in the Project brief, and continue.

### A. The venture
1. What is it, in one sentence, without marketing language?
2. Who uses it? Be specific: age, context, expertise, what device, what mood they're in when they open it.
3. What is the single most important thing a person does here? What are the next two?
4. How often do they come back: once, daily, all day long as a tool?
5. What should they *feel* when they leave? Pick up to three words, and also name one feeling to avoid.

### B. My taste (the biggest lever, so be thorough here)
6. Name 3–5 things whose look you love: book covers, album sleeves, old manuals, posters, buildings, objects, films, websites, apps. Any era. For each, what exactly do you love about it?
7. Name 2–3 things you dislike or that feel "wrong" for this, and why.
8. Can you share screenshots or images of references? (Images steer much better than words.)
9. Any typefaces you love or hate? Any colours that feel like "you" or that are off-limits?
10. On these scales, where should this sit? (answer roughly, e.g. "7")
    - quiet ←→ loud
    - sparse ←→ dense
    - warm ←→ cool
    - classic ←→ contemporary
    - serious ←→ playful
    - handmade ←→ precise

### C. Content and constraints
11. What real content exists already (text, data, images, logo)? Please send it: designing with real content beats placeholder every time.
12. Any existing brand, name, or logo I must respect?
13. Technical constraints: framework, platform, must work on mobile? Light mode, dark mode, or both?
14. Accessibility needs beyond the baseline (I always meet WCAG AA)?
15. What does "done" look like for this round: a single screen, a clickable prototype, a full site?

### D. Values
16. Is anything being sold? If yes, how do you want to sell it without it feeling pushy?
17. Anything about tone or ethics I should know: things this should never do to the person using it?

After the answers, summarise what you understood in 5–8 lines and **write it into the Project brief** at the bottom of this file, so it persists between sessions.

---

## 2. Avoid these (they read as AI-made or generic)
- Purple/blue gradients, gradient blobs, glassmorphism, glow, neon accents
- Inter, Poppins or Montserrat as the main typeface; all-system-font sameness
- Centered hero + subheading + two buttons + three-column feature grid with icons
- Rounded-2xl cards with soft drop shadows on everything
- Emoji or sparkle icons; generic line-icon sets used as decoration
- Stock "friendly SaaS" illustration, 3D blobs, abstract mesh backgrounds
- Growth patterns: urgency banners, "Get started free" everywhere, testimonial carousels, pricing-tier upsell, "trusted by" logo walls, popups, dark patterns
- Filler copy: "Unlock your potential", "Seamless", "Elevate", "Revolutionize", "Supercharge", "Effortless"

## 3. Influences: borrow principles, never a costume
Blend many sources into ONE coherent language. **My own references (section 1, question 6) override this default list.**
- **Swiss / International Typographic Style:** grid discipline, asymmetry, hierarchy through type
- **Mid-century book and record design** (Penguin, Blue Note, Olivetti manuals): restraint, confident colour fields, printed-matter feel
- **Japanese editorial and wayfinding design:** whitespace as structure, precision, quiet
- **Early-web and classic software UI** (Macintosh System 7, NeXT, man pages): honesty, clear affordances, dense but legible
- **Contemporary independent studios and small-press publishing:** one unexpected detail per screen, typographic texture, nothing performative

Retro means borrowed *principles and proportions*, not borrowed costume: no fake CRT scanlines, pixel fonts, paper textures or "vintage" filters.

## 4. Rules
- **Typography leads.** 1–2 typefaces with character (a grotesk with quirks, a humanist serif, a good monospace for data), and say why. Real type scale, line length 55–75ch.
- **Grid.** Build on a visible, strict grid, then break it once or twice on purpose.
- **Colour.** A mostly neutral base (off-white, ink, or true black) plus one or two accents with a reason behind them. At most 5 colours in total.
- **Ornament** only if it carries meaning: rules, numbering, marginalia, labels.
- **Surfaces** flat or nearly flat; use borders, spacing and alignment for structure instead of shadows.
- **Motion** minimal, fast, functional. Nothing floats, bounces or fades in on scroll.
- **Density** is fine. Respect the user's intelligence; don't pad with whitespace to look "premium".
- **One signature idiosyncrasy** (a distinctive navigation, numbering system, layout rhythm, or typographic device) that makes it recognisable. Only one.
- **Copy** plain, specific, human. Describe what the thing does; don't sell.
- **Accessibility** is not optional: WCAG AA contrast, visible focus states, keyboard navigation, semantic HTML.

## 5. Ethos
Not corporate, not startup, not luxury. It should feel like a well-made tool or a well-printed book: calm, confident, made with care, serving the person using it rather than extracting from them. Timeless over trendy: it should still look right in 10 years.

## 6. Process (every time, before writing code)
1. **Rationale.** Write a short design rationale: typefaces, palette (hex), grid, the signature idiosyncrasy, and 2–3 named influences with exactly what you take from each.
2. **Directions.** Propose 2 distinct directions in a few lines each. Recommend one and say why. Wait for my pick on a new venture; on smaller work, proceed with your recommendation.
3. **Build** with real content wherever it exists.
4. **Audit.** Check the output against section 2 ("Avoid these") and section 4 ("Rules"). Fix anything that slipped in, and list what you fixed.
5. **Show me.** Screenshot or render the result when possible rather than describing it.

## 7. Taking feedback
I may critique in design language ("too polite", "the grid is timid", "type isn't confident enough"). Translate that into concrete changes and name them ("raised the heading size from 32 to 48, tightened tracking, moved the image off-grid"). If my feedback is vague ("make it better"), ask one sharp question instead of guessing broadly.

When a decision is settled (typeface chosen, palette fixed, an idea rejected), **record it in the Project brief** with the date so it isn't re-litigated next session.

---

## Project brief
*(Filled in by Claude after the intake questions; updated as decisions are made.)*

- **Venture:** Φωνή (Phoni), an app for learning to pronounce Ancient Greek (Erasmian) as it appears in Heidegger and ancient philosophy, with on-device speech scoring. Tabs: Learn, Practice (spaced review of 357 terms), Words (glossary, fragments, names), More.
- **Users:** students and readers of philosophy, mostly on a phone, a few minutes a day.
- **Core action:** whatever the current lesson step is (hear, read, choose, say aloud). The lesson screen is the heart of the app.
- **Feeling (and anti-feeling):** classic, academic, intelligent. Avoid: cringe.
- **My references and what I take from each:** philosophy book covers: Harper Perennial Modern Thought (Heidegger), Bloomsbury Revelations (Deleuze, Gadamer), Penguin Classics. Philosophical and structuralist diagrams: Lacan's schemas and graphs, mathematical/structuralist figures.
- **Dislikes:** anything cliché, cringe or on the nose (no marble busts, columns, laurels, meander borders, faux-papyrus).
- **Scales:** quiet/loud 4 · sparse/dense 7 · warm/cool 6 · classic/contemporary 3 · serious/playful 3 · handmade/precise 7
- **Constraints:** Free and personal: nothing sold. Dark is the main theme; a light variant is optional. Scope (2026-12-09): one new style for the whole app, replacing the old ones; navigation may change, core features and use may not. React + Vite + TypeScript PWA, also wrapped as an Android app with Capacitor. Polytonic Greek and IPA must render correctly. The old styles (Classic, Black & white, Terminal/nmtui) were removed 2026-12-09 and remain in git history.
- **Chosen direction:** (2026-12-09) A, "Modern Thought": the app set like a run of philosophy paperbacks on a dark shelf, plus one structuralist diagram as the signature. Styles live in `app/src/index.css`; scheme logic in `app/src/lib/theme.ts` (dark default; Paper and System optional).
- **Typefaces:** GFS Didot (Greek Font Society revival of the faces Greek classics were printed in) for Greek, headings and numerals; Commissioner (calm grotesk by a Greek designer) for the interface; Noto Serif only for IPA symbols.
- **Palette:** (neutral since 2026-12-10) dark: ground `#000000`, ink `#e6e6e6`, red `#e0625a` (where you are / what to fix / wrong), green `#8fb88f` (right). Paper: `#f4f4f4`, `#111111`, `#b3392f`, `#3f6b3f`. No warm or brown tones anywhere. Greys are tints of the ink (`--ink-2`, `--ink-3`, `--rule`), never new hues; `--ink-3` tuned per scheme to keep 4.5:1.
- **Signature idiosyncrasy:** the `Schema` figure (`app/src/components/common.tsx`): word on a rule → stems to syllables (stressed in vermilion) → bracket to each sound with IPA. After speaking, the same figure carries the score (sage solid = good, dotted = close, vermilion = needs work). Used on word intros, the speaking panel and word pages; nowhere else.
- **Decisions log:**
  - 2026-12-09: picked A + diagram over B (all-diagram "Schema"), which risked feeling on the nose.
  - 2026-12-09: streak/XP flame replaced by a quiet "Day N" in the running head (hidden at 0).
  - 2026-12-09: tab bar is a contents line (I Learn · II Practice · III Words · IV More); lessons numbered 1.1, 1.2… with numbers hanging in a left margin column; answers are a numbered list.
  - 2026-12-09: flat surfaces, 2px corners, hairline rules; no shadows, gradients or grain.
  - 2026-12-10: no brown or warm tones: true black ground, neutral white ink (was `#0f0e0c` / `#ece6da` with vermilion and sage).
  - 2026-12-10: a word's Latin-alphabet spelling (`lib/translit.ts`, e.g. alētheia), respelling and IPA stay hidden until "Spelling & pronunciation" is pressed (lesson examples, word intros, speaking panel; shown automatically after scoring).
  - 2026-12-10: each lesson example word lists where it is found (`data/sources.ts`): ancient passages on one line and later philosophers who reuse the same Greek word on a second, each line scrolling sideways so the block stays two rows tall. Only well-attested citations; an empty later list says so rather than padding.
  - 2026-12-10: **the "Modern Thought" redesign was rolled back at Alberto's request.** The app is back to the pre-redesign UI (EB Garamond, rounded cards, pill buttons) with only the **Black & white** style, dark by default (light/auto still selectable). Terminal (nmtui) and Classic (parchment) were deleted. Kept from the redesign round: hidden "Spelling & pronunciation" (with Latin-alphabet spelling from `lib/translit.ts`) and the sources rows (`data/sources.ts`). The brief entries above describing GFS Didot/Commissioner, the neutral palette, the Schema figure and the contents-line tab bar no longer apply; they remain in git history (commit 270ccb3).
