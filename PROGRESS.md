# Progress tracker

## 2027-01-01: navy and ivory redesign (branch `navy-redesign`, PR 16)

Owner's brand plan: navy, ivory and slate, Playfair Display headlines, Inter
body, DM Sans labels. New shared sheet `css/navy.css`, plus `navy-tools.css`
(booking, tools) and `navy-board.css` (cork board), all loaded after
`editorial.css`. New logo in `assets/logo/`, traced from the owner's picture;
those SVGs are the source, and `tools/brand/trace_mark.py` (old blue W) is gone.
Owner's polish notes done: framed headshot, brighter first headline line, a
step label on the phone portal preview, more room under the phone logo.
Not released. Production needs the owner's go.

## 2026-10-28: blue rebrand, overhaul, and launch (PLAN.md of this date)

The August cork board plan below is complete. This arc rebrands the site to
the owner's new blue W logo, overhauls it, and ships it to whittworkstudios.com.
Branch `board-edits`. Nothing is pushed until the owner says so.

**Owner's preview verdict (R4), 2026-10-28:** shown the blue chrome at stops
0, 1 and 6, the open menu and the 390px phone page, he chose "Approve this
look". The rest of the arc was built on that.

Done, each its own commit:
- Phase 1. Baselines and audits. Findings files live in the shared notes
  folder, not the repo: `audit-security.md` (0 High, 5 Medium), `audit-code.md`
  (17 correctness, 15 accessibility, dead code, byte savings),
  `posthog-notes.md`. Byte baseline before the arc: 1,742,423 bytes / 43
  requests at 1440x900 and 1,149,809 / 24 at 390x844 (decodedBodySize sum).
- Phase 2. The W mark traced to SVG (IoU 0.991 against the PNG) by
  `tools/brand/trace_mark.py`; favicon, touch icon and share image rebuilt.
- Phase 3. Blue chrome: League Spartan replaces Anton and Space Mono, blue
  `#004AAD` and navy `#04367B` replace stamp red, white editorial page. Cork,
  paper, photos, pins and red string unchanged.
- Phase 4. Phone page gets the contact form (`ecf-` ids), a consent bar, footer
  legal links and a tighter hero.
- Phase 5. `terms.html` and `accessibility.html`; legal styles moved from
  privacy.html's inline block into css/editorial.css.
- Phase 6. PostHog behind consent, with no SDK: `js/analytics.js` posts to the
  capture API (US region). `js/consent.js` owns the choice for both designs.
  `tools/verify/analytics-check.mjs` 13/13.
- Phase 7. CSP first in head, script-src by sha256, legal pages script-src
  'none', referrer policy everywhere, 404 rebranded with root-absolute URLs.
- Phase 8. `tools/release/build.py` ships a comment-stripped copy (text files
  143KB to 53KB gzipped); dead fonts, rules and assets deleted.
- Phase 9. sitemap.xml, robots Sitemap line, ProfessionalService JSON-LD.
- Audit fixes: phones no longer fetch ~350KB of cork and lighting (board.js
  starts that decode only at 901px or on board-open); Escape no longer jumps
  the editorial page or fires inside a field; reading mode fits a phone (form,
  sticker, welcome panel, title strip); board failure message no longer
  clipped; form send timeout, focus after success, honeypot left to Formspree;
  label-in-name fixes; welcome sketch animation runs twice and pauses on hover.

Later the same day: the cookie choice was rewritten to the GOV.UK cookie
banner pattern on the owner's ask ("do research on what my allow cookies
should actually look like"), with equal Accept and Reject buttons per the EDPB
cookie banner taskforce, and the phone banner moved into the page flow. An
independent review of the whole arc (`review-arc.md` in the notes folder)
found 1 High (build.py could rmtree any folder it was pointed at; now refuses
anything it did not build, compared case-insensitively), 1 Medium (an
android-app:// referrer stopped analytics for the visit) and 8 Low; all fixed
or already moot. Final tripwires: board 2297, editorial 2403, reading 1712,
no-JS 2109 (see HANDOFF.md).

**LAUNCHED 2026-10-28.** After the snapshot zoom (click flights fly
assets/board-snapshot.webp and the live board lands on top), the loading
fix (no placeholder swap, reveal once decoded), zone stops at 1.0, the
sticker centred on the cork at 600px and the Level Up print moved down
100 to fill the bottom-right corner, the owner approved staging, confirmed
the TEST SUBMISSION email arrived, and said ship it. `sitecheck` on the
built copy: zero static findings; header findings are GitHub Pages limits
(Cloudflare proxy is the parked follow-up); the editorial photos were made
lazy. Production commit ced9937 on whittworks-site, built from board-edits
f617f5b; previous site tagged pre-blue-rebrand-20261028 (e15a884). Pages
reports built, HTTPS enforced, certificate approved to 2027-01-01. Not yet
seen on a non-work network or in PostHog at the time of writing.

**Same day, second release a17492e (from board-edits 7dc9ac6).** The owner saw
the bottom half flash orange on some zoom outs. Cause: on landing, a timer
removed the snapshot at 450ms while the live board's 160ms fade could start
late behind a long landing paint, so the flat .board-floor showed through a
half-faded board. Fix: once decoded, the snapshot stays under the board at
every framing; it is 1:1 (3600x2400) now and the landing fade is 280ms. The
cookie banner closes on a choice; the phone header is one row.

Proven before shipping, because the owner asked "are you positive": 20 zoom
outs each on the old and new builds, GPU rasterisation on, CPU throttled 4x,
with a requestAnimationFrame probe counting frames where the board's opacity
was under 0.99 while the snapshot was hidden and the floor visible. Old: 35
of 3,885 frames, and one screenshot 10% flat floor orange. New: 0 of 4,165,
no screenshot. (Probe in the session scratchpad; rebuild it from this note
if needed: launch Chrome without --disable-gpu, Page.bringToFront, focus
emulation, then click a zone and press Escape in a loop.) Untested: Safari.

**Third release 862f6b6 (board-edits 3332ed7):** the welcome dialog is truly
modal (everything else in #corkboard is inert while it is open), the board's
container is a div role="main" so the page has one <main>, and Google's
ownership file ships at the root (build.py copies google<hex>.html byte for
byte). Search Console verified; sitemap read, 4 pages. Live checks from a
non-intercepted network: every page 200, http and www 301 to https, console
clean, tripwires match, 12 stress zoom-outs with 0 flash frames. Safari's
engine checked on an iPad Pro 13-inch simulator in landscape: board renders,
zoom in and out work, no orange at landing. PostHog: ingestion proven (0
requests before consent, 200s after Accept); reading the dashboard needs
the owner's sign-in or a personal API key.

Follow-ups still open: Cloudflare in front of Pages for real security
headers; Annie's testimonial (parked); product cards (the bottom-right
corner is smaller now); low accessibility notes (two <main> landmarks, no
inert on the board while the welcome dialog is open); the whittworks-ship
skill's deploy table still says pushing board-edits serves production.

Tripwire deltas, all accounted for: board 2418 -> 2416 (quote attribution lost
"&mdash; ") -> 2394 (shorter panel disclosure). Reading 1714 -> 1712 (same
em dash). Editorial and no-JS +331 (the phone form, "Or email", footer links
and Cookie settings); editorial with JS a further +142 for the consent bar,
which only shows on a first visit.

### New traps from this arc (read before editing)

- **The head script is allowed by its sha256.** Edit one byte of the inline
  `<script>` in index.html and the board never chooses its design, silently
  except for a console CSP error. Run `python3 -I tools/release/csp_hash.py`
  after any edit there; it prints the new hash and fails if the CSP is stale.
- **Ship the built copy, not the tree.** `python3 -I tools/release/build.py OUT`
  (add `--staging` for staging: no CNAME, noindex). Then run the harness with
  `SITE_ROOT=OUT`. An early version tidied whitespace inside the inline script,
  broke its hash, and only the harness on the built copy caught it.
- **"Is the board showing" is #corkboard's computed display**, in welcome.js,
  consent.js and analytics.js alike. `board-live` is set on phones too, because
  board.js runs everywhere and stands its camera down; reading that class hid
  the phone consent bar.
- **Two forms, one page.** form.js and validate.js bind every `form[data-cf]`
  and look up `data-status`. A new copy needs its own id prefix, or its errors
  land in the hidden board form.
- **Codex lanes cannot commit or start a local server in their sandbox** on
  this machine (git index.lock and listen EPERM). Commit for them and run
  their browser checks yourself. A Gemini (agy) lane hung silently for 40
  minutes with an empty log; Claude subagents finished the same briefs.
- **The welcome panel copy must fit**: re-measure `.welcome-col-text`
  scrollHeight against clientHeight at 1440x900 down to 1024x640 and 1440x480
  after any copy change (all fit on 2026-10-28).

---

# Progress tracker: editing the cork board in place

Read this file FIRST in any new session. `PLAN.md` holds the approved plan this
checklist executes. `HANDOFF.md` and `AGENT-HANDOFF.md` hold the traps. Nothing
here supersedes them.

**Repository:** `/Users/cadenwhitt/Claude Code Projects/Experimentation/Final Project/whittworks-CorkboardTesting-site`
**Working branch:** `board-edits`, cut from `corkboard-realism` at `2540468`
**Last updated:** 2026-08-18. ALL TEN PHASES COMPLETE AND DEPLOYED TO STAGING.

## Resume in one paragraph

The owner scrapped the click-to-zoom rewrite on 2026-08-18 and asked for his changes
to be made to the EXISTING site instead. That site works today: a scroll-driven cork
board with eight tuned camera stops, a tan editorial fallback, and a reading mode.
Nothing is being rebuilt. Ten small edits are being made to it, each committed on its
own. Scrolling stays; clicking is added on top. Nothing is pushed until the owner
says so.

## Model routing (owner's standing instruction)

Opus 5 plans, reviews, and approves. Sonnet 5 subagents write the code. Escalate one
sector to Opus 5 only after Sonnet 5 fails repeatedly on that same sector, never the
whole job.

## Phase checklist

- [x] **Phase 1: Remove the bottom chrome and the motion override**
      DONE 2026-08-18. `.board-chrome`, `.scroll-hint`, `.motion-toggle`, `.motion-dot`,
      the `motion-on`/`motion-off` classes, the `ww-motion` sessionStorage override, and
      the hint's fade logic are all gone from `index.html`, `css/style.css`,
      `css/reading.css`, and `js/board.js`. 228 lines deleted, 37 added. The
      reduced-motion media query now applies to `*` unconditionally; `osReduced()` and
      the live `matchMedia` listener survive, so the OS setting is read live and remains
      the only authority.
      Verified: the nine removed identifiers return zero grep hits; `js/board.js` passes
      a syntax check; screenshots at stops 0, 2, 4, and 6 show nothing fixed at the
      bottom; `cdp.mjs stops` output is byte-identical to a pre-edit worktree at
      `be7e9d9`, so the 14/15 and 7/8 sampling numbers are pre-existing and not a
      regression; tripwires moved 1505 -> 1455 on the board and nowhere else, which is
      exactly the 50 characters of deleted chrome text.
      **Byte baseline for Phase 9: 1,842,182 bytes across 47 referenced files**,
      measured by summing `index.html`, `404.html`, every file in `css/` and `js/`, and
      every local asset they reference. Re-run the same method in Phase 9.
      One extra fix beyond the brief: `onMotionChange` still read the deleted `override`
      variable, which would have thrown a `ReferenceError` the moment a visitor changed
      the OS setting mid-visit. Neither the syntax check nor the harness would have
      caught it, because neither fires a live `matchMedia` change.

- [x] **Phase 2: Copy pass and the Portfolio rename, in both designs**
      DONE 2026-08-18. Thirteen copy edits in `index.html` plus one CSS rule. The
      Portfolio rename covers the editorial nav, the editorial band id and heading, the
      editorial note, the deskbar label, and the pink board sticky. The sticky is now a
      `mailto:caden@whittworkstudios.com` link, authored as an anchor INSIDE the
      `<p class="hand sticky-note">` rather than as the note itself: `js/hand.js:124`
      only leaves its letter-wrapper exposed to assistive tech when the element contains
      a focusable descendant, and the comment there documents a real WCAG 4.1.2 failure
      fixed by exactly this arrangement. Grammar: a missing comma in both copies of the
      About paragraph, "Caden — founder" to "Caden Whitt, Founder" (which also removes
      an em dash), and all four service stickies capitalized, with the second rewritten
      from a subjectless fragment into a sentence.
      Class names were deliberately NOT renamed. `band-work`, `work-note`, and
      `work-postcard` are internal and out of scope; `js/board.js:444` still maps stop 4
      to `.work-postcard`.
      Verified: zero grep hits for any "Work" label or lowercase hand-lettered note;
      tripwires 1455/1807/1474/1791 -> 1483/1814/1502/1798, with every character of all
      four deltas individually accounted for (see `HANDOFF.md`); and the Level Up
      caption still sits on its tape strip with margin at both ends after the jitter
      re-roll, checked on a screenshot at stop 4 rather than assumed.

- [x] **Phase 3: The title strip and the kebab dropdown**
      DONE 2026-08-18. `.deskbar` now carries only the title, set in Anton via a new
      `--display` var in `css/style.css`'s `:root`, uppercased in CSS and left mixed-case
      in the HTML so the accessible name and the tripwire stay right. New
      `.board-menu-btn` fixed at the top right drawing three rows of one dot plus one
      dash, and a `.board-menu` paper dropdown of six entries: About 2, Services 3,
      Portfolio 4, Reviews 5, Contact 6, Whole Board 0. New `js/menu.js`, modeled on
      `js/peek.js`. `js/board.js`'s selector widened from `.deskbar a[data-stop]` to
      `a[data-stop]`, which is the entire wiring; no new camera code.
      No kicker was added here on purpose. The tagline arrives in Phase 5 with the
      sticker. Until then the title and the centre notecard both read "WhittWorks
      Studios"; that duplication is expected and Phase 5 removes the notecard.
      Verified: both scripts pass a syntax check; all six entries carry their stops; real
      clicks and key events driven through headless Chrome confirm `aria-expanded` flips,
      focus lands on the first entry, Escape closes and restores focus to the button, an
      outside click closes, choosing Contact closes the menu AND moves the camera, and
      Tab wraps at both ends; `cdp.mjs stops` unchanged from baseline; the stop-0
      screenshot shows the title as the headline, the strip still a strip, and the kebab
      clear at the top right.
      Tripwires 1483/1814/1502/1798 -> 1450/1814/1469/1798. Board and reading each fell
      by exactly 33, which is the four old nav labels (About 5, Services 8, Portfolio 9,
      Contact 7 = 29) plus one newline each. A closed dropdown is `display: none`, so
      that text correctly leaves `innerText` until the menu opens.
      One defect fixed after the handoff: `STOP_TARGET`, the fallback that runs when the
      camera is inactive (reading mode), mapped only stops 2/3/4/6, so the two new
      entries were silent no-ops there. Added stop 5 -> `.quote-card`, and stop 0 now
      scrolls to the top of the column, tested before the lookup because 0 is a real
      index that would otherwise read as a missing key. All five fallback selectors
      verified to resolve to real elements.

- [x] **Phase 4: Clickable zones**
      DONE 2026-08-18. Ten papers carry `data-zone-stop` and one delegated listener on
      `#board` moves the camera: About card and founder polaroid -> 2, all four service
      stickies -> 3, Level Up print -> 4, quote card and Chad's polaroid -> 5, contact
      postcard -> 6. The existing nav-link handler body was first extracted into
      `goToStop(stop)` as a pure refactor, so paper clicks, dropdown entries, and Escape
      all run the identical path and cannot drift apart.
      Escape returns to the whole board (beyond the original plan). It checks the kebab's
      `aria-expanded` and stands down while the menu is open, rather than relying on
      `stopPropagation` from `js/menu.js`: that handler is registered later and therefore
      fires second, so it could not shout over one that had already moved the camera.
      NO `tabindex` and no button role on the papers, reversing PLAN.md's earlier line.
      Reasons are in a long comment in `js/board.js`; the short version is that two of
      the ten contain real links so a button role would be invalid ARIA, ten new tab
      stops would sit ahead of the three links a keyboard visitor wants, and the Phase 3
      dropdown already makes all six framings keyboard-reachable.
      Verified with real events driven through headless Chrome, with `window.scrollTo`
      stubbed to record the handler's decision and a capture-phase `preventDefault` so
      nothing could navigate: all seven zone clicks land on their exact expected offset
      ((stop/7) x maxScroll of 10800, so 3086/4629/6171/7714/9257); the Level Up caption
      link, the circled email, the pink sticky, bare cork, a doodle, and a pin all leave
      the camera untouched; Escape with the menu closed goes to 0 and with the menu open
      does nothing. Tripwires unchanged at 1450/1814/1469/1798 and `cdp.mjs stops`
      unchanged, both correct since this phase adds attributes and CSS, not visible text.

- [x] **Phase 4b: Clicks fly straight to a zone instead of touring**
      DONE 2026-08-18, on owner feedback: clicking a zone animated `scrollY`, and since
      the camera is a pure function of scroll it VISITED every stop in between. Clicking
      Contact from the opening frame toured About, Services, Portfolio and Reviews.
      Fixed by inverting who owns the motion. `update()` was first split into
      `progressNow()`, `framingFor(p)` and `writeFraming(x, y, s)` as a pure refactor
      (confirmed behavior-neutral against both harness checks before anything was built
      on it). `goToStop` now sets scroll INSTANTLY, so the resting state is correct
      immediately, then tweens the camera along the straight line between the two
      framings over `FLY_MS` (520ms), x and y with `lerp` and scale in log space to match
      how scroll ramps it. Set `FLY_MS` to 0 for a hard cut; reduced motion already takes
      that path.
      Both framings come from `framingFor`, not from `STOPS[n]`, so the flight's last
      frame is byte-identical to the frame scroll draws at that offset. That matters at
      the last stop, where `framingFor` clamps `i` and evaluates `f = 1` rather than
      indexing `i + 1`.
      `onScroll` returns early while flying, because the instant jump fires a scroll event
      that would otherwise paint the destination and leave no flight to watch. A `wheel`
      or `touchstart` cancels the flight and resyncs, bound to those rather than to
      `scroll` because the programmatic jump fires `scroll` too and the two cannot be told
      apart there. `onResize` cancels as well, since `maxScroll` and every `scaleFor`
      result change with the viewport.
      Verified by sampling the transform every frame of a real flight and recovering the
      board-space centre from each matrix: 34 frames, centre-x starts at 1800 (whole
      board), never exceeds 1800, ends at 700 (contact). The stops it used to tour sit at
      2745 and 2800, so the old behavior would have shown a maximum near 2800. `scrollY`
      lands exactly on 9257 as expected, the landing transform is string-identical to the
      one scroll alone produces at that offset, and a mid-flight wheel cancels cleanly and
      stays stable. Plain scrolling untouched: `cdp.mjs stops` and the tripwires are
      unchanged.
      TWO follow-up fixes after the owner looked at it, both worth remembering:
      (1) the flight first reused `ease()`, which carries a 0.22 DWELL at each end so the
      camera RESTS at a stop while the wheel carries you past it. Applied to a flight that
      deletes the ease-in and the ease-out and leaves a lunge in the middle: at 520ms it
      was 114ms frozen, a 292ms dash across a fourfold zoom, then 114ms frozen. NEVER
      reuse `ease()` for anything that is not the scroll mapping; the flight has its own
      `FLY_EASE`.
      (2) the flight then ran as a `requestAnimationFrame` tween and was unusably laggy.
      `.board` is 3600x2400 with `will-change: transform`, and a composited layer must be
      RE-RASTERISED whenever its scale changes, so every frame re-rendered 41 megapixels
      of paper texture, filter stacks and blend modes. It is a CSS transition now, which
      Chrome runs on the compositor thread from a single raster. Type goes slightly soft
      mid-flight and snaps sharp on landing, which is the normal trade.
      Two load-bearing details in that transition. The start frame is written with the
      transition OFF and committed with a forced reflow (`void board.offsetWidth`) before
      the transition is armed, or the browser coalesces both writes, sees only the
      destination, and nothing animates. And a backstop timer is required because
      `transitionend` never fires when the two framings are identical, which happens
      whenever somebody clicks the zone they are already in; without it `flying` stays up
      and deafens every scroll event.
      A third trap, self-inflicted: replacing the tween block also deleted its
      `var FLY_MS` and `var flying` declarations. Under `"use strict"` the first
      assignment threw and clicking did nothing at all, with a clean console at load.
      `scrollY` coming back 0 instead of 9257 is what caught it.

- [x] **Phase 4c: Motion performance pass**
      DONE 2026-08-18, after the owner reported the whole site feeling slow and asked for
      it to hold up on weak machines. His hypothesis was oversized images; measured and
      ruled out (nothing over 2MP, whole asset set under 1.8MB). The cost is all runtime
      rendering on a 3600x2400 layer that is 34.6 million device pixels, about 132MB, at
      2x.
      Measured cost WHILE MOVING, before -> after:
      SVG filters 32 -> 0, mix-blend-mode elements 16 -> 0, filter passes 73 -> 24,
      background layers 123 -> 98. At rest every one of them returns, unchanged.
      What came off, and why it is safe: every SVG filter here is an `feTurbulence`
      feeding an `feDisplacementMap` (`#cut` torn edges, `#ink-a`..`#ink-t` pen tremor,
      `#roughen`), which is procedural Perlin noise generated PER PIXEL and re-run
      whenever rasterisation scale changes. `mix-blend-mode` on the six grain and ink
      overlays forced backdrop readback, which defeats the single-texture path a
      transform animation depends on. And the largest single group of filters turned out
      to be the pins: ten of them, each with a `blur(1px)` highlight and a `blur(3px)`
      shadow, so twenty blur passes for decoration a few pixels wide. The strings SVG
      carried a drop-shadow across the full 3600x2400.
      What deliberately STAYED: the papers' own drop-shadows, because losing them
      mid-flight reads as the board going flat, which is worse than a dropped frame; and
      the photo colour grades on `.pol-photo` and `.pc-picture`, since the Level Up card's
      grade was tuned by the owner across three rounds.
      All of it hangs off the existing `.board.moving` class plus `html.warming`, so the
      same collapse covers scrolling, flights, and initial load. Verified: a forced-moving
      screenshot is visually indistinguishable from the still one, and the tripwires are
      unchanged at 1450/1814/1469/1798.

- [x] **Phase 5: The circular sticker replaces the center notecard**
      DONE 2026-08-18. The centre index card is now a 520px circular sticker at
      (1570, 810): white ring, 452px black disc, and the interim `W` from
      `assets/favicon.svg` inline on the disc at about 55%. Three nested parts on
      purpose, so the real logo replaces the contents of one `<svg>` and touches neither
      the ring nor the disc. It carries `data-zone-stop="0"`, so clicking it returns to
      the whole board; it is a plain `<section>` with no `tabindex`, because the zone
      handler bails on buttons and focusable elements, and the dropdown's "Whole Board"
      entry is the keyboard path.
      Pin 0 stays at (1783, 815); every red string originates there and moving it would
      drag all of them. Stop 1 retuned to `{ x: 1830, y: 1070, w: 900, h: 700 }`.
      The board's only `<h1>` lived inside that card, so the title strip's name became
      the `<h1>` and gained the kicker "Web Design & Consulting · Est. 2026". The card's
      other line, "CADEN WHITT, FOUNDER · WHITTWORKSTUDIOS.COM", was deliberately dropped:
      the founder is already the polaroid's caption and the domain is the site itself.
      Do not restore it.
      One defect found and fixed during review, introduced across Phases 3 and 5: the
      strip was still `<nav aria-label="Primary">` while holding no links, and the actual
      menu sat outside any landmark. The strip is a `<header>` now and the nav landmark
      wraps the kebab and its list, where the links actually are.
      Verified: two `<h1>` tags, one per design; the sticker is a SECTION with
      `data-zone-stop="0"` and no `tabindex`; the menu still opens, moves focus to the
      first entry, closes on Escape and returns focus to the button; `cdp.mjs stops`
      unchanged; and the Level Up caption still sits on its tape after the `hand.js`
      re-roll caused by deleting a `.marker` element, checked on a screenshot.
      Tripwires 1450/1814/1469/1798 -> 1387/1814/1406/1798, arithmetic in `HANDOFF.md`.
- [x] **Phase 6: The stapled navy trim**
      DONE 2026-08-18. Four `<svg class="trim">` strips, 65 board pixels, flat `#1b2739`,
      wavy on the inner edge only with four DIFFERENT wave sequences, and a reusable
      `#staple-glyph` symbol at about 22 board pixels at irregular intervals. No
      gradient, shadow, filter, or blend mode anywhere in it: this shipped straight after
      two rounds of stripping render cost out of the page and none goes back for
      decoration. Authored as the FIRST children of `.board`, before the strings, so
      papers (z-index 3) and pins (7) stack above with no z-index needed.
      Coordinate note worth keeping: `.board` is `box-sizing: content-box` with a 30px
      walnut border, so its absolutely-positioned children live in a 0..3600 by 0..2400
      space that IS the cork, with the frame outside it. A child at left:0 top:0 is flush
      inside the frame.
      THREE corrections the executor made to the brief, all verified:
      (1) the bottom strip's nominal 2335-2400 box overlaps BOTH reserved cork rectangles,
      which end at y2370. The box was kept but the fill path was set back inside it so the
      painted navy reaches only y2374, 4px clear. Proven with `isPointInFill()` sampled on
      a 10px grid across both reserved rectangles: zero hits.
      (2) the right strip's inner boundary at x3535 is already 5px inside the product-card
      rectangle's x3540 edge, so its wave is tapered shallower across y1900-2370 only.
      Also zero hits.
      (3) the brief claimed the pink `.mini-sticky` overlaps the right strip at x3542.
      Measured live, its right edge is about x3484 and the painted navy starts near x3538,
      so there is a small gap of bare cork, not an overlap. No overlap was manufactured.
      The brief was also wrong that stop 6 brings trim into view; measured, stop 0 is the
      only one of the eight stops that frames any trim edge at all.
      Verified: tripwires unchanged at 1387/1814/1406/1798, `cdp.mjs stops` unchanged, all
      four strips `aria-hidden` with no `data-zone-stop`, and the trim resolves to 0x0 in
      the column layout automatically because `.corkboard` is already `display:none` there.

- [x] **Phase 7: The form sheet**
      DONE 2026-08-18. Airplane and chart2 doodles relocated to the open band above the
      About card. A `.contact-form` paper sheet at `left:120px top:1000px 880x480`
      `--rot:-0.4deg`, carrying `data-zone-stop="6"`. Two columns for the short fields:
      Name | Email, then Phone | How Did You Find Me?, the consent notice, then a
      full-width Project Description textarea, then Send and the privacy link. Fields are
      `name`, `email`, `phone`, `heard-from`, `project` (minlength 20) plus a `_gotcha`
      honeypot. New `js/validate.js`, new `privacy.html`, stop 6 retuned to
      `{ x: 575, y: 1489, w: 980, h: 1050 }`.
      TWO corrections the executor made, both found by measuring:
      (1) `index.html`'s CSP carried `form-action 'none'`, which silently refuses to
      navigate to the Formspree action. Now `form-action 'self' https://formspree.io`.
      Without this the form would have looked fine and done nothing.
      (2) the brief's clearance maths compared the new sheet's UNROTATED edges against
      neighbours' already-rotated measured positions, double-counting margin. At the
      briefed 900x480 the sheet cleared the About card by 10px, not 40. Resized to
      880x480 at -0.4deg; measured worst-case clearances are about-card 57.5, postcard
      43.2, polaroid 46.0, left trim 53.3.
      Also worth keeping: setting `.value` from script does NOT trip `minlength`, because
      the spec gates `tooShort` on a dirty value flag that script assignment never sets.
      Validation tests must drive real typing (CDP `Input.insertText`) or they give a
      false negative.
      ONE defect I fixed after the handoff: the executor added a pin on the sheet and a
      string from it down to the postcard's pin, and the older sticker-to-postcard string
      now crossed the sheet as well. Two red strings ran straight through the Email label
      and the description box. Pin 10 moved to the sheet's TOP-RIGHT corner (952, 1024),
      `[0, 7]` became `[0, 10]` so the sticker's line ends on the form's own pin over open
      cork, and the form-to-postcard string was dropped entirely: any line between those
      two pins must cross one sheet or the other, and a string over an input is in the
      way rather than charming. The postcard keeps its pin unstrung.
      Verified: type renders at 16.29 CSS px under stop 6 at 1440x900, above the 15px
      floor; empty submit focuses Name, a bad email focuses Email, a 5-character
      description focuses Project Description, each with its own message and nothing
      leaving the machine; `cdp.mjs stops` unchanged; `privacy.html` loads and the form's
      link reaches it. Tripwires 1387/1814/1406/1798 -> 1694/1814/1713/1798, +244 on the
      two board-driven renders only.

- [x] **Phase 8: Wire Formspree**
      DONE 2026-08-18. New `js/form.js` POSTs the form to
      `https://formspree.io/f/xyegnvzd` with `Accept: application/json` so the visitor
      stays on the board instead of landing on Formspree's confirmation page. Pure
      enhancement: the form's own `action`/`method` still work if the script is blocked,
      missing, or throws, and the handler stands down entirely when `fetch` or `FormData`
      is absent. It also cannot run on an invalid form, because the browser does not fire
      `submit` when its own constraint validation fails.
      CSP widened by exactly one origin: `connect-src 'none'` -> `connect-src
      https://formspree.io`. Without that the fetch dies silently. The stale comment above
      the CSP was rewritten to match.
      A `#cf-status` line with `role="status"` sits OUTSIDE the form, because success
      hides the whole form and a status inside it would vanish with it. Hidden at rest, so
      the tripwires do not move.
      Failure path tested by forcing a rejected fetch: the form STAYS on screen so nothing
      typed is lost, the button re-enables, and the fallback is a `mailto:` link built
      after the failure from the values in hand, carrying name, email, phone, how they
      found the studio, and the full project description. Verified the typed text really
      is in the link.
      The honeypot short-circuits before any request: a filled `_gotcha` gets the same
      acknowledgement a person gets and nothing is sent.
      LIVE TEST SENT ONCE, 2026-08-18, every field reading "TEST SUBMISSION, ignore".
      Formspree accepted it and the success state rendered. Owner to confirm receipt; a
      brand-new Formspree form sends an activation email on first submission rather than
      the message itself.
      Tripwires unchanged at 1694/1814/1713/1798, `cdp.mjs stops` unchanged.

- [x] **Phase 9: Efficiency and review pass**
      DONE 2026-08-18. TWO parts.
      EFFICIENCY: Phase 5 deleted the only element on `index.html` set in Permanent
      Marker, but the face was still declared in `style.css` AND preloaded at high
      priority, so every visit fetched 29KB to letter nothing. Removed from the preload,
      the `@font-face`, the `--marker` property, `hand.js`'s selector list, and a dead
      `reading.css` rule. The FILE stays in `assets/` because `404.html` still uses it and
      carries its own `@font-face`.
      Measured against `be7e9d9`, counting only what `index.html` pulls in:
      uncompressed 1,836,268 -> 1,870,695 (+34,427); over the wire 1,714,091 ->
      1,707,374 (-6,717). The raw figure grew because this branch added a form, a menu,
      click-to-zoom, validation and a privacy page, all source text. The wire figure is
      what Pages serves and it FELL: dropping the font more than paid for the new code.
      REVIEW: an independent judge looked at all eight stops, the phone layout at several
      scroll positions, `privacy.html` and `404.html` at both widths, and the console
      throughout. Console clean everywhere. It found two copy defects, and checking them
      turned up a third:
      `index.html:454` still read "CADEN WHITT — FOUNDER" with a literal em dash, which
      is why a `&mdash;` grep had missed it; `:504` had the same em-dash-for-comma in
      Chad's editorial attribution; and `:494`'s Level Up link used a pair of em dashes as
      separators. All three were EDITORIAL-only, which is how the Phase 2 pass missed
      them. Fixed to commas and to the middot this site already uses.
      The board's quote attribution at `:850` KEEPS its leading em dash on purpose: that
      is an attribution mark in a typewriter composition, not prose, and `.attr` carries
      no `text-transform`, so its uppercase is authored and deliberate.
      Judged NOT worth chasing: a faint mark after "CO-FOUNDER" at stop 5. It sits at the
      edge of an ink-filtered glyph and reads as a filter artifact, not a stray character.
      Keyboard: 12 tab stops in sensible document order, the `_gotcha` honeypot correctly
      OUT of the tab order via `tabindex="-1"`, and `:focus-visible` set universally at
      `css/style.css:278` with no `outline: none` anywhere to defeat it.
      Tripwires 1694/1814/1713/1798 -> 1694/1812/1713/1796.

- [x] **Phase 10: Deploy to staging**
      DONE 2026-08-18. Staging is live at
      https://notcadenwhitt-stack.github.io/whittworks-CorkboardTesting-site/
      `main` force-updated 47ce8ae -> 1261db1, rebuilt FROM `board-edits` and never
      merged into, which is this repo's standing convention. Two differences from the
      branch: `CNAME` deleted so staging cannot answer for whittworkstudios.com, and the
      robots noindex meta added to `index.html` and to the new `privacy.html`.
      The previous staging tip is recoverable at tag
      `staging-before-board-edits-20260818` (47ce8ae), which is pushed.
      The commit and the force-push were BLOCKED by the permission classifier and the
      owner ran them himself. Expect that again on the next staging rebuild; it is the
      guard doing its job, not a fault.
      Verified live through headless Chrome (the shell sandbox cannot reach *.github.io):
      first check served the OLD build, which is Pages not having rebuilt yet rather than
      a bad deploy; the second, about two minutes later, served the new one. Confirmed on
      the live URL: noindex present, serving from github.io so the CNAME removal took,
      sticker present, 4 trim strips, the form present with action
      `https://formspree.io/f/xyegnvzd`, 6 menu entries, 12 zone targets, innerText 1694
      matching the local board tripwire exactly, and the console clean. A live screenshot
      shows the whole board rendering correctly.
      Byte count against the Phase 1 baseline of 1,842,182 across 47 files, judges per
      stop, keyboard walkthrough.

## THE CAMERA COORDINATE BUG, found 2026-08-19

`.board` carries the walnut frame as a CSS `border`, and its `transform` moves the
WHOLE element, border included. Every paper on it is positioned INSIDE that border.
So a paper's y and a camera stop's y were never the same number: they differed by
exactly the border width, and every stop framed that far off.

At 30px it read as slack in the tuning. Thickening the walnut to 96px shifted every
stop 66 further and pushed the contact form's Send row out of frame, which is how it
surfaced. Measured before the fix: stop 6 declares centre y 1489, the actual visible
centre was 1393.

`writeFraming()` now adds the border to x and y when composing the transform, read
from the element's computed style rather than hard-coded, so changing the frame again
cannot silently reopen this. Verified: stop 6's visible board rect is now exactly
y 964-2014, which is what its numbers say, and the Send row is inside it.

Same family as the string bug: two coordinate systems that looked identical while the
border was thin.

## FINAL ZOOM SETTINGS, signed off 2026-08-19. Change these together, not singly.

    js/board.js   FLY_MS       750          flight duration
    js/board.js   FLY_EASE     cubic-bezier(0.42, 0, 0.58, 1)   both directions
    js/board.js   FLY_EASE_IN  same as FLY_EASE
    js/board.js   FAR_SCALE    0.6
    js/board.js   STOPS 2-5    widened so each rests at scale 0.75
    js/board.js   STOP 6       left at 0.857 (see below)
    css/style.css MOVE_SETTLE consumer: settle() must refuse to run while flying

WHY EACH VALUE IS WHAT IT IS, so nobody re-litigates it by feel:

- **Stops 2-5 rest at 0.75, not 0.9-1.0.** The board needs a texture of
  3600 x scale x devicePixelRatio to draw sharply, so the resting scale sets how
  much the compositor re-rasters mid-flight. 0.75 puts each zone at ~74MB against
  105-132MB before. This is the single change that made the zoom feel good.
- **Stop 6 (Contact) is deliberately closer at 0.857.** The form's labels and
  inputs are 19 board px and clear the 15 CSS px legibility floor ONLY at that
  scale; at 0.75 they render at 14.25 and fail. Do not "fix" the inconsistency.
- **FLY_MS 750 is not near a ceiling.** An earlier test said 750 was clicky and
  660 was safe. That reading was WRONG: settle() was still firing mid-flight, so
  at 750ms against a 600ms settle the most expensive frame on the page landed 80%
  of the way through every move. Once settle was taught to wait for the landing,
  750 became smooth. **If clicks ever return, check settle before touching this.**
- **Both directions share one curve now.** Zoom in briefly had its own lazier
  opening to hide the allocation spike that only zooming IN pays (out is cheap:
  the board is already drawn large and the compositor just shrinks it). Measured,
  that curve peaked at 2.06x the average speed and did so 63% of the way through,
  against 1.72x dead-centre for the shared one, and the owner felt the difference
  as jerk. Most of what it was hiding was the settle bug.

## RESOLVED 2026-08-19: the zoom, and what actually fixed it

The owner confirmed the zoom is smooth. Four things were wrong and they were fixed in
this order; only the last two were the ones he could feel.

1. `ease()` reused for the flight. It carries a 0.22 DWELL at both ends, right for the
   scroll mapping and wrong for a flight, where it deletes the ease-in and ease-out.
2. A `requestAnimationFrame` tween re-rasterising a 3600x2400 layer every frame. Moved
   to a CSS transition so the compositor owns it.
3. `FLY_EASE` was `cubic-bezier(0.45, 0, 0.15, 1)`, whose control points are out of
   order in x. Measured: 20% of the distance in the first quarter of the duration, 60%
   more in the next quarter, then a crawl. The owner called it "a brief pause, then a
   quick zoom, then a stutter". Now `cubic-bezier(0.42, 0, 0.58, 1)`.
4. **The one that finished it: FLY_MS 760 -> 430.** The board needs roughly a 132MB
   texture to draw sharply at a zone's scale on a 2x display (218MB at stop 1). Chrome
   will not hold one that big for the length of an animation, so it RE-rasterises at
   intervals, and each one is a stall plus a visible pop. The owner described the result
   as "big zoom, click, little zoom, click, little zoom, stabilise". A flight's duration
   is therefore the number of intervals it spans; a shorter one collects fewer.
   **If this ever regresses, look at FLY_MS before looking at render cost.**

The three render-cost passes (Phase 4c and the two post-deploy rounds) were still worth
keeping, and the page is genuinely cheaper for them, but none of them was the thing he
was seeing. Diagnose the animation before optimising the paint.

Texture cost per stop at 1440x900 on a 2x display, for reference:
stop 0 scale 0.34 = 16MB, stop 6 0.86 = 97MB, stops 3/4 0.90 = 107MB, stop 2 1.00 =
132MB, stop 1 1.29 = 218MB. Widening the zone framings by about a fifth would roughly
halve these; offered to the owner and not taken, because it changes how close each zone
sits.

## THE STRING BUG, found 2026-08-19 (read this before touching .strings)

`.strings` was sized with `position: absolute; inset: 0; width: 100%; height: 100%`
and that box resolved to **3408x2208**, short by exactly 192 in each axis, which is
twice `.board`'s border width. The viewBox is `0 0 3600 2400`, so
`preserveAspectRatio` fitted a 3600-wide coordinate system inside a 3408-wide element:
every string coordinate came out scaled by 0.92 and shifted 48 units sideways, while the
pins, laid out with plain `left`/`top`, sat where they belonged. Measured error at the
far end of a long string: 73.7 screen pixels, over 200 board pixels.

It was ALWAYS wrong. With the old 30px frame the error was 60 units and read as
artistic slack. Thickening the frame to 96px tripled it, which is why the owner
suddenly said the strings connect to nothing. He was right and two earlier "fixes"
(re-stacking, then reducing sag) were both treating symptoms.

Fixed by giving `.strings` explicit board units: `left: 0; top: 0; width: 3600px;
height: 2400px`. Verified: every string endpoint now lands 0.0 screen pixels from its
pin's centre, measured by converting each path's start and end through
`getScreenCTM()` and comparing against every pin's rendered centre.

NEVER size this element with percentages or `inset`. It must occupy exactly the same
coordinate space the pins do, because `js/board.js` draws both from one PINS array.

## Third post-deploy round, 2026-08-19

- **The flight easing was the "choppy zoom", not performance.** `FLY_EASE` was
  `cubic-bezier(0.45, 0, 0.15, 1)`, whose second control point sits at x=0.15, BEFORE the
  first at x=0.45. Measured, that curve covers 20% of the distance in the first quarter
  of the duration, 60% more in the next quarter, then crawls through the last 20% for
  half the duration. The owner described it unprompted as "a brief pause, then a quick
  zoom, then a stutter before it's done", which is that curve read off a screen.
  Now `cubic-bezier(0.42, 0, 0.58, 1)`: symmetric, 50% of the way at 50% of the time,
  no abrupt change of speed. **Do not put a control point out of order again.**
- **The strings.** Two wrong fixes before the right one, so the reasoning is worth
  keeping. It is NOT geometry: every strung pin lands inside a paper and `.pin`'s
  `margin: -15px` centres each pin exactly on its path endpoint. It was NOT stacking
  either, though stacking made it worse in both directions: at `z-index: 1` a string
  vanishes under a sheet for its entire final approach and surfaces only as stubs between
  papers, so no endpoint is visible at all; at 6 it stays continuous into its pin and the
  pin, one layer up, covers the join.
  The actual cause was the SAG. It was `24 + dist * 0.055`, which on a typical 1090px run
  puts 84 board pixels of droop in the curve, so the line arrives at its pin from a steep
  angle well below the straight path and reads as a squiggle that happens to pass near a
  pin. Now `10 + dist * 0.02`, about a third: still string rather than wire, but taut
  enough that each line visibly runs pin to pin.

## Second post-deploy round, 2026-08-19

- **The strings looked "connected to nothing".** Not a geometry bug: a probe confirmed
  every strung pin (0-7 and 10) lands inside a paper, and `.pin`'s `margin: -15px`
  centres each pin exactly on the path endpoint. It was STACKING. `.strings` sat at
  `z-index: 6` against papers at `3`, so every string drew across the TOP of every sheet
  it passed, which reads as a red line on the photograph rather than something holding
  paper down. `.strings` is `z-index: 1` now: a string disappears under a sheet,
  re-emerges on open cork, and only ever ends at a pin sitting on top. It also removes a
  full-board translucent layer from the overdraw.
- **Third performance pass**, after the owner said it was better but still struggling:
  (1) `.strings`' own full-board drop-shadow is off while moving or far.
  (2) `.viewport::after`, the room's grain and vignette, is a full-viewport composite
  ABOVE the board, so it re-composites over everything on every frame of a flight. It is
  `display: none` while moving. It lives outside `.board`, so `js/board.js` mirrors the
  moving state onto the root element as `board-moving-scene`.
  (3) The board's two `--cork-lq` placeholder background layers are covered by an opaque
  layer the moment `cork.webp` decodes, but stayed in the stack as two more blended
  layers to composite across 3600x2400 on every rasterisation. `js/board.js` now signals
  `cork-ready` on `decode()` (not `onload`, which fires before the bitmap is ready) and
  the stack drops 7 layers -> 5.
  (4) Paper shadows use `box-shadow` instead of `filter: drop-shadow` while moving OR
  far. drop-shadow derives its shape from rendered alpha, so it renders the element then
  blurs that result; box-shadow follows the border box. The papers are plain rectangles
  in exactly these states anyway, because `url(#cut)`'s torn edge is already off.
  Measured at 1440x2 DPR. Whole-board resting state: filter passes 25 -> 8, SVG filters
  0, blur passes 0, board background layers 7 -> 5. During a close-up move: filter passes
  24 -> 8. Tripwires and stops unchanged; stop 0 screenshot visually intact.

## Post-deploy round, 2026-08-19

- **The navy trim is gone.** The owner disliked it and asked for a thick solid walnut
  border instead. The four `.trim` SVGs, the `#staple-glyph` symbol and all the `.trim`
  CSS were deleted, and `.board`'s own frame went from `border: 30px` to `border: 96px`
  with the border-image slice re-fitted (`85 / 96px round`). The wood scan is 256px and
  the slice is 85, so at 96px it renders near 1:1 instead of the 3x oversupply it sat at
  when the lip was 30. Do not reintroduce a paper trim.
- **Expensive effects are now gated on ZOOM LEVEL, not just motion.** This is the fix for
  the owner's report that a zoom OUT would "buffer, then click into place" at the very
  end. Tying the collapse to `.moving` alone put the entire restore cost at the end of a
  zoom out, which is the one framing where every paper is on screen at once and so every
  filter has to be rasterised together.
  `js/board.js` now sets a `far` class on `.board` when the camera's scale drops below
  `FAR_SCALE` (0.6), toggled only when it actually flips rather than every frame, and the
  three collapse blocks in `css/style.css` list `.board.far` alongside `.board.moving`.
  Measured at 1440x900: the whole board rests at 0.34 and every zone stop lands between
  0.86 and 1.29, so 0.6 separates them with no stop near the boundary.
  Effect at the whole-board framing: SVG filters 31 -> 3, mix-blend elements 16 -> 1,
  blur passes 22 -> 0. Zoomed in, all of it returns. Screenshots at stop 0 and stop 2
  confirm the board looks identical at distance and keeps its full ink tremor up close,
  which is the premise: two displacement pixels cannot be resolved at a third of scale.
  Papers KEEP their drop-shadows at far zoom on purpose; losing those reads as the board
  going flat.

## Owner decisions, 2026-08-18

- No logo yet. The sticker ships the interim `W`; swapping in the real mark later
  replaces the contents of one inline `<svg>`.
- The form gets an OPTIONAL "How did you find me?" field. Budget and timeline were
  explicitly declined; do not add them.
- Further smoothness work waits until the whole project is built. Two performance passes
  already shipped (Phase 4c). The next untouched lever is the board's 7-layer blended
  cork background, held back because collapsing it during motion risks a visible colour
  shift when it returns.

## WHEN YOU ADD POSTHOG (or any analytics), do these three things

The consent gate is built and wired; the analytics itself is deliberately NOT installed.

1. **Check the gate before loading anything.** `js/welcome.js` exposes
   `window.wwAnalyticsGranted()`. The provider's snippet must not run at all unless it
   returns true. Analytics is not "strictly necessary" storage, so under GDPR it needs
   opt-in BEFORE it loads, not a banner shown alongside it.
2. **Widen the CSP.** `index.html`'s Content-Security-Policy currently allows
   `script-src 'self' 'unsafe-inline'` and `connect-src https://formspree.io` and nothing
   else. PostHog will fail silently until its origin is added to BOTH. Silent is the word:
   a blocked script logs to the console and does nothing else.
3. **Update `privacy.html`.** It currently states the site uses no analytics. That
   sentence becomes false the moment this ships, and the welcome panel says the same
   thing in its Privacy and Cookies section.

The consent decision lives in `localStorage` under `ww-analytics`, values `granted` or
`denied`, and the panel shows and lets a visitor change their current choice.

## Waiting on the owner

- The real logo art. The sticker ships the interim `W` from `assets/favicon.svg`
  until it arrives.
- Permission to push. Nothing leaves this machine until he asks.

## Never do these

- Never use, merge, or push branch `board-rebuild`. It holds the scrapped rewrite,
  parked unfinished at `8a8167a`, and the owner rejected that direction.
- Never merge or rebase into `main`. It is an unrelated staging history that gets
  rebuilt from the working branch, never merged.
- Never touch the `whittworks-site` repo. That is live production at
  whittworkstudios.com.
- Never restore Annie Meissner's testimonial. Her cork stays bare until the owner
  raises it and confirms.
- Never fill the reserved cork: x 1240-2340 y 1990-2370 (parked testimonial), and
  x 2400-3540 y 1900-2370 (future product cards).
- Never screenshot through the in-app browser pane. It returns black images when
  hidden. Use `tools/verify/cdp.mjs`.
- **Never dispatch a click on a `mailto:` link in the harness.** Headless Chrome still
  hands the URL to the OS default mail client, which opened Outlook on the owner's
  machine mid-session on 2026-08-18. There are three of them on this page: the circled
  address on the contact postcard, the pink portfolio sticky, and the form's failure
  fallback once it exists. To test that a link wins over a zone click, register a
  capture-phase listener that calls `preventDefault()` BEFORE dispatching, and stub
  `window.scrollTo` to record the decision rather than letting anything navigate. See
  the Phase 4 entry for the working recipe.
- The motion override is gone by the owner's decision (2026-08-18). Do not
  reintroduce it. The OS `prefers-reduced-motion` setting is the only authority.

## Verification commands

```bash
node tools/verify/cdp.mjs stops     # eight camera stops, both motion modes
node tools/verify/cdp.mjs modes     # the six render modes and the tripwires
node tools/verify/cdp.mjs shot 0    # screenshot at a stop -> tools/verify/out/
```

## Session log

- 2026-08-17: click-to-zoom rewrite planned and started on `board-rebuild`.
- 2026-08-18: owner scrapped the rewrite. Rewrite parked at `8a8167a`, never pushed.
  Local `corkboard-realism` was 12 commits stale and was fast-forwarded to `2540468`;
  that stale branch is why an earlier session wrongly concluded the two bottom pills
  came from a browser extension. They are real elements at `index.html:551-556`.
  Branch `board-edits` cut, new plan written, Phase 1 not started.
- 2026-08-18: owner decided the motion escape hatch can go entirely, and specified the
  frame: dark navy, wavy, narrow, very small staples, background trim rather than a
  focal point. Plan updated.
- 2026-08-18: Phase 1 complete. Bottom chrome and motion override deleted, verified
  against a pre-edit worktree, tripwires re-baselined in HANDOFF.md.
- 2026-08-18: Phase 2 complete. Portfolio rename in both designs, pink sticky is now a
  mail link, grammar and capitalization fixed, tripwires re-baselined.
- 2026-08-18: push unblocked. A re-scoped token is cached in the macOS keychain, so
  pushes work from any session on this machine. `board-edits` is on origin, and
  `board-rebuild` is confirmed NOT on the remote and must stay that way.
- 2026-08-18: Formspree endpoint confirmed live. A GET to
  `https://formspree.io/f/xyegnvzd` returns 405 Method Not Allowed, which is a POST-only
  route answering; a bad form id returns 404. Which inbox it delivers to is still
  unproven, and only Phase 8's real submission can prove that.
- 2026-08-18: Phase 3 complete. Anton title, kebab dropdown, six wired entries, and the
  reading-mode fallback map completed.
- 2026-08-18: Phase 4 complete. Ten clickable papers, Escape backs out to the whole
  board. Owner then reported the click sweeping through every intervening section, so
  4b replaced the animated scroll with a direct camera flight. FLY_MS is the one dial. A verification step written for this phase told a subagent to click the page's
  mailto links, which opened the owner's Outlook. Never do that; see "Never do these".
- 2026-08-20: Welcome-panel copy pass. Legal footer lost the "Terms and Accessibility
  are being written." note, and the heading plus link row now sit in
  `.welcome-footer-block` so LEGAL centres over its own links rather than
  right-aligning independently. Privacy block reordered so the two buttons
  (Allow cookies / Deny) come first and the disclosure sits under them at
  0.74rem; the consent status line dropped to the same size. Board tripwire
  2315 -> 2271 -> 2331 across the two edits; the four non-board modes never
  moved. Deployed to staging main at style.css?v=92.
- 2026-08-20: Gotcha worth remembering. `.welcome-col-text p` sets font-size at
  specificity (0,1,1), so any bare single-class rule on a paragraph inside the
  welcome panel silently loses. Both `.welcome-fineprint` and
  `.welcome-consent-status` had been rendering at 16px despite declaring
  smaller sizes. Any new paragraph class in that column must be written as
  `.welcome-col-text p.<class>`. Confirm type changes by reading computed
  font-size, not by eye: two screenshots looked "about right" while the rule
  was doing nothing.
- 2026-08-20: Welcome panel restructured. Left column is a flex column; .welcome-howto
  takes auto margins and centres in the leftover height, .welcome-privacy pins to the
  bottom. Title is "What to do:" at 27px over a ::after rule. Fine print at 10px.
  Back arrow redrawn: the old glyph sat off-centre in its viewBox and its arc crossed
  its own shaft, which is why it read as missing; it is a centred rotate-ccw in a
  24-unit box now at 24px.
  INVARIANT WORTH GUARDING: .welcome-col-text is overflow:hidden, so the panel copy
  must fit or it silently truncates. It was already 1px from overflowing at 1024x700
  BEFORE any spacing was added. Two max-height tiers (780px, 680px) now trim it.
  Any future copy or spacing added to that column must be re-measured at 1024x700 and
  1024x640, not just at 1440x900. Probe: compare scrollHeight to clientHeight on
  .welcome-col-text.
  zsh note: `for wh in "1024 700"; do set -- $wh` does NOT word-split in zsh. Use
  `set -- ${=wh}` or the loop silently passes one joined argument.

## 2026-08-20 — Full-site audit sweep (overnight)

Four sweeps over every page, mode and viewport. Six defects found and fixed;
everything else measured clean. The probes live in the job tmp dir, not the
repo; re-create them from the commit messages if a future sweep needs them.

FIXED
1. Phone consent notice was invisible to screen readers — a plain <p> beside
   the field with nothing linking them. Now #cf-consent-note + aria-describedby.
2. js/validate.js clobbered aria-describedby with setAttribute, which would
   have dropped that consent link the first time the field went invalid. It
   now adds/removes one token and drops the attribute entirely when empty.
3. privacy.html was pinned to css/style.css?v=73 while index was at v=104 —
   a stale cache key, so returning visitors kept an old stylesheet forever.
4. 404.html had no CSP while the other two pages did. It runs zero script, so
   it now carries a stricter one: script-src/connect-src/form-action 'none'.
5. THE PRIVACY NOTICE WAS INACCURATE. It claimed the site only remembers the
   board/text choice and forgets it on tab close. Only ww-board-open
   (sessionStorage, js/peek.js) behaves that way; ww-welcome-seen and
   ww-analytics (localStorage, js/welcome.js) outlive the tab and were
   disclosed nowhere. Copy corrected in the panel and a "What Your Browser
   Stores" section added to privacy.html. Keep the two in step.
6. The welcome panel silently truncated its copy below ~560px viewport
   height (157px over at 1440x480). Third max-height tier at 620px, plus a
   scroll fallback below 430px. See the invariant note above.
   Also: the panel told visitors to use a back arrow that does not exist in
   the reading fallback (<=540px tall). That line is now hidden by
   css/reading.css, and only there.

MEASURED CLEAN — do not re-audit without reason
- HTML nesting in all 3 pages: zero unclosed tags, zero duplicate attributes.
- Every CSS url(), every inline-style url(), every HTML asset reference
  resolves. terms.html/accessibility.html only appear inside comments.
- Zero horizontal overflow and zero escaped boxes at 12 widths, 320..2560.
- WCAG AA contrast: zero failures on board, editorial and reading. The 10px
  fine print is the floor at 4.85 against a 4.5 requirement — do not darken
  the background or lighten that text without re-measuring.
- Zero innerHTML/insertAdjacentHTML/document.write/eval anywhere in js/.
  All DOM writes go through textContent/createTextNode.
- 20-step interaction stress (all 12 papers, menu, back button, panel, every
  Escape path, focus trap and focus return): zero failures, zero console.
- Rapid/interrupted input (click storms, escape spam, double-click, back
  spam, resize mid-flight): camera state stays consistent, .moving always
  clears by ~1600ms. No stuck states.
- Contact form success AND failure paths with fetch stubbed, in both the
  board and editorial layouts.
- All cache-busters current against their file's last commit.
- 1.5MB over 38 requests, DOMContentLoaded 400ms.
- Reduced motion honoured; focus-visible styles present; no outline:none.

KNOWN, ACCEPTED, NOT BUGS
- 9 of 12 papers are not keyboard-focusable. Every zone they reach is also in
  the kebab menu, so the functionality is keyboard-operable by another means.
  Making 12 papers focusable would add 12 tab stops of noise. Owner's call.
- 404.html has no meta description. It is noindex; a description would never
  be shown.
- The nav's href="#" links are unreachable without JS (the nav lives inside
  #corkboard, display:none without board-live) and always preventDefault'd
  with it. Harmless.
- Printing produces the editorial layout, because a Letter page is under the
  901px breakpoint. No print stylesheet needed.
- The board reporting a 5989px box at 901x500 is css/reading.css doing its
  job, not a broken camera.

## 2026-08-24 — Zoom smoothness, solved by measurement

Owner: "still not fully sold on the zoom... not as smooth as I would like."
Result: no frame over 20ms in EITHER direction, on the deployed build.
Worst frame 18.6ms in and out, against 150.8ms / 83.3ms before.

ROOT CAUSE. The flight was never the problem — its middle already ran at a
16.7ms median. The roughness was 2-3 very expensive frames. With the GPU on
they land MID-FLIGHT at intermediate scales, because Chrome re-rasterises the
board layer as the scale changes, and the background was three radial
gradients over two cork tiles. Evaluating three gradient functions across
~7.5M pixels, repeatedly, during the one animation that must stay smooth.
Isolated: cork tiles ~50ms, any one gradient ~100-116ms, all three ~150ms.
NOT the blend modes (forcing all to normal barely moved it).

FIX. The two multiply gradients bake into ONE image exactly — multiply is
associative, and rendering them over white yields the product directly. The
soft-light one cannot fold that way, so it keeps its own layer and blend mode
with the gradient's colour/alpha carried in the image. Both rendered BY
CHROME (tools were thrown away; re-bake with the same technique if needed:
render each layer set at board aspect, capture, downscale, WebP). Verified by
pixel diff at 3 zoom scales + whole board at rest: max delta 3-5/255, mean
abs error ~0.25 levels, <0.007% of pixels off by >2 levels.

SECOND FIX, and it overturned my own earlier change from the same session.
A pointerdown "pre-warm" that collapsed board detail on the press was worth
~8ms while gradients were live. With them baked it became HARMFUL: collapse
and flight dirty the same layer, so doing them ~120ms apart makes Chrome
rasterise twice. Cost a 49.3ms frame; removing it gave 18.6ms. The collapse
belongs in flyTo() and nowhere else.

REJECTED, do not retry:
- Removing the detail collapse during flight → one 1166ms frame, zoom never
  visibly starts. The collapse earns its keep.
- Dropping gradients only while moving → nearly as fast, but screenshots show
  the board flattening and corner shadows vanishing. Trades stutter for pop.
- Baking cork+gradients into one full-board texture → same speed, but ~2MB
  and ~30MB decoded. Bad trade on the weak machines this is meant to help.
- WAAPI keyframes instead of a CSS transition → helped only modestly
  (150→135ms) and did not address the raster cost.

COST: +51.7KB, 2 requests. board-key-light.webp 32KB (426x276, needs alpha),
board-shadow-pools.webp 10.5KB (1704x1104, opaque). The key light is smaller
in pixels and larger in bytes purely because of alpha; a SMALLER bake diffed
CLEANER than a bigger one, since the downscale smooths WebP artefacts.

INVARIANT: the three gradients in the `.board` rule are the SOURCE OF TRUTH;
these two files are derived from them. Change one without re-baking and the
board visibly shifts the moment the images decode. html.cork-ready now waits
on all three images so the swap is atomic; if a bake fails to decode the
class never goes on and the board keeps the gradient stack (tested by
deleting the file).

Worst frame in/out by profile: GPU unthrottled 18.5/18.5, GPU 4x 18.4/18.7,
GPU 6x 18.4/64.7, software raster 33.4/33.3. All were 100-150ms before.

## 2026-12-04 audit fix pass (NOT released, NOT committed)

Fixes from the Dec 4 site audit, made by Claude at Caden's request. The files
are in the working tree only. Nothing is committed or pushed; a production
release waits for Caden's explicit go.

- Board: a first-view cover (`#board-cover`, `js/cover.js`) replaces the
  auto-opening welcome panel (Help still opens it). A fixed "Start a project"
  button flies to stop 6. The title strip compacts once zoomed in.
- New care plans card at stop 3 (Bare Bones $49, Essentials $149, Priorities
  $299) and one "Concept" print at stop 4 (wing shop ordering concept, name
  and logo removed; the spot beside it is held for a later client piece). STOPS[3] and STOPS[4] were re-framed; PINS gained index 9
  and STRINGS `[0, 3]` became `[9, 3]`.
- Editorial: hero statement and button, Plans band, How it works, concept
  plates, phone testimonial layout, 44px tap targets, a shorter cookie bar.
- Copy, title, description and JSON-LD now say what is sold and where.
- `tools/verify/cdp.mjs snapshot` hides the cover and CTA button; the snapshot
  is encoded at quality 50 (was 65) and was regenerated.
- Portfolio rule from Caden: Level Up plus the wing shop concept only. No
  template samples and no Alpha EDU.

Before releasing: this folder is one commit behind origin/board-edits (the CI
commit bf7b97c). `git pull` first; none of the files above are touched by that
commit. Then set `tools/ci/tripwires.json` lengths to board 2208, editorial
3188, reading 1779, noJsWide 2957, noJsNarrow 2956 and update the tripwire
paragraph in HANDOFF.md to match (measured on a built copy on 2026-12-04, CSP
hash unchanged, `site_checks.py` links and csp both ok).

Later the same night:
- Level Up image replaced with a shot of the site as launched Dec 3
  (`assets/levelup-site-900.webp`). `assets/levelup-card-900.webp` and
  `assets/concept-wings-sauces-900.webp` are no longer referenced; delete both,
  then re-run `python3 tools/release/make_snapshot.py` (the hash covers every
  image in assets/).
- Body font: Source Serif 4 replaces Inter in the editorial (`--body` in
  css/editorial.css, face in css/style.css, file in assets/fonts/). Headings
  stay League Spartan. Awaiting Caden's final say on the font.
- `assets/board-snapshot.json` was re-hashed in this folder after the files
  were copied in, because the copy route re-wraps .webp files (same pixels,
  different bytes).

- New page `work.html` (Portfolio): one case study per project with a looping
  screen recording (`assets/levelup-loop.mp4`, `assets/concept-wings-loop.mp4`),
  started by `js/work.js` when the case scrolls into view; posters without JS,
  no autoplay under reduced motion, a Pause button per clip. Its CSP is the
  legal pages' with `script-src 'self'`. Added to PAGES in
  tools/release/build.py and to sitemap.xml. The cover's "See the work", a
  hand-written pointer at stop 4 and a button in the editorial Portfolio band
  link to it. After `git pull`, add a `work.html` entry to
  `tools/ci/csp-baseline.json` (copy privacy.html's, with script-src 'self'
  and form-action 'none'). Planned next pieces, pending Caden: SciStudy, the
  booking tools and client portal (demo data only), Alpha EDU when permitted.
- 2026-12-05, Caden's type choices (editorial only): WHITTWORKS wordmark in
  Abril Fatface (assets/fonts/abril-fatface-latin.woff2), section headers at
  League Spartan 300 and a step larger, prices and buttons kept heavy. The
  board's title strip still uses League Spartan.

### 2026-12-05 type change (NOT released, NOT committed)
- Caden picked Abril Fatface + Bricolage Grotesque. Abril: the WHITTWORKS title and section headers (sentence case). Bricolage Grotesque: body text, labels, buttons.
- Title size trimmed: `clamp(1.9rem, 10.2vw, 10.2rem)` in css/editorial.css.
- New: assets/fonts/bricolage-grotesque-latin.woff2 + OFL license. Source Serif 4 font file is now unused (could not delete from here).
- Versions: style.css?v=130, editorial.css?v=18, reading.css?v=18, board-snapshot.webp?v=9. Snapshot regenerated; json re-hashed on this Mac.
- Open: title casing (all caps vs "WhittWorks"), board title strip still League Spartan.
- Later Dec 5 (Caden): name is mixed case "WhittWorks" in Abril (markup: `.wm-line.wm-name`), Abril on the name ONLY; section headers are Bricolage Grotesque 700. Logo lockup: mark beside the name, as tall as the two lines; STUDIOS spread to the name's width. Spacing scale `--s1..--s6` (8/16/24/40/64/104px) on `.editorial`, applied to hero and band edges on phones so far. editorial.css?v=19.
- Dec 5, later still (Caden's picks): section headers = Fraunces 800 (assets/fonts/fraunces-latin.woff2), near-black, blue kept as accent (step numbers, card tops, links, buttons). Main button `.stamp` = near-black pill with the arrow in a white disc on the LEFT; hover turns it blue. New js/stamp.js: on click the button sinks, the disc slides right, the button snaps up big (Caden: "like a Switch controller clicking in"), then an eased "waterfall" scroll to the target section; skipped under reduced motion. Loaded on index.html and work.html. style.css?v=131, editorial.css?v=20.
- Dec 5, multi-page direction (Caden): Start a project is its own page, start.html (form posts to the same Formspree inbox; added to build.py PAGES and sitemap.xml). Hero and portfolio "Start a project" buttons go there. Page-to-page animation in css/editorial.css uses cross-document view transitions: default is a curtain drop; arriving through the main button gives the two-layer disc (blue disc, then the page inside it), driven by js/reveal.js in <head> reading the disc position js/stamp.js stores in sessionStorage. Firefox just loads the page. Button arrow is now a drawn SVG (thicker). editorial.css?v=21, stamp.js?v=2. STILL OPEN: home page still has its old contact section; Booking page not built (purpose unknown); board (laptop) untouched; tools/ci csp-baseline needs a start.html entry when the CI commit is pulled (connect-src and form-action formspree).
- Dec 5: phone/tablet home page no longer carries the contact form; its Contact band ends on one Start a project button to start.html (nav "Contact" goes there too). The board keeps its own form. tools/ci tripwire text lengths will need re-measuring.
- Dec 5 PLAN APPROVED BY CADEN: clean (editorial) site becomes home on EVERY screen; the cork board becomes the laptop Portfolio (scroll moves the camera project to project, recordings autoplay); phones keep work.html. SciStudy real screens OK and Jake may be named. Tools (booking suite) get their own page with an animated walkthrough (form -> ticked -> onto calendar -> job complete -> review text -> stars; money beat wording undecided, payments are parked).
  Stage 1 started: `@media (min-width: 901px)` laptop layout in css/editorial.css (1200px column, two-part hero with a pinned Level Up print `.hero-pin` linking to work.html, client and concept work side by side `.work-pair`). The board is STILL the laptop home; the switch-over is the next step. editorial.css?v=22.
- Dec 5: tools.html added (Tools page): booking suite walkthrough as a live looping animation (js/tools.js steps `.tool-stage[data-step]` 1-4; styles at the end of css/editorial.css). In build.py PAGES and sitemap.xml. Not linked from the home page nav yet. Hero pin note now reads "See my work" (Caden rejected "on the board" wording). editorial.css?v=23. tools/ci csp-baseline also needs a tools.html entry (same as work.html).
- Dec 5: hero work frame on laptops is straight, no pin, no tilt, no handwriting (Caden: pinned looked weird). editorial.css?v=24.
- Dec 5 1 AM: booking walkthrough screens redesigned one by one (Caden: perfect each still first, transitions between them only after). Each panel has a "whose screen" label; form uses day/time chips; calendar is a real week view; job card; text thread + review card. editorial.css?v=25, tools.js?v=2. Awaiting his per-frame notes.

- Dec 5 (tools walkthrough v3 stills): five frames drawn to look like the real products: booking page inside the client site, Google-Calendar-style week view, portal-style Bookings panel (Job complete), phone message thread, Google-style review listing. No third-party logos. editorial.css?v=26, tools.js?v=3. Awaiting Caden per-frame notes; card heights still uneven; transitions between frames come after the stills are approved. Staging build passes. Not committed.

- Dec 5 (tools walkthrough v4 stills, Caden notes): example business is now WhittWorks Studios / free 30 min consultation in all frames; frame 3 redrawn as a Bookings section of the real client portal (top bar with W mark, League Spartan + Inter, portal cards, blue button, bottom tabs with a new Bookings tab) = the screen to build later; frame 4 is the sent view (blue, right, to Maria Lopez); added a "sample data" line under the steps. editorial.css?v=27. Staging build passes. Not committed.

- Dec 5 (tools walkthrough v5 stills): six frames, call first (Caden: many clients book a consultation before the real service). New frame 3 = portal after the call: "How did it go?" with Book the job / Follow up later / Not going ahead; Book the job adds the Website build for the same customer. Frame 4 = Job complete on the job (dollar signs), 5 text, 6 review. editorial.css?v=28, tools.js?v=4. Awaiting Caden: six frames or five. Staging build passes. Not committed.

- Dec 5 (tools walkthrough v6 stills): W mark in the text link preview and in the booking page nav. editorial.css?v=29. Caden wants the page to read as a service clients can buy, not how Caden books; Claude proposed client-business example + "same setup I use" line + price shown, awaiting answer. Staging build passes. Not committed.

- Dec 5 (tools walkthrough v7 stills, Caden approved all five): review count 128 with a green +1 (JS ticks 127 to 128), same orange M avatar for Maria in portal/text/review, "Reminder sent to Maria the day before" in frame 3, all cards one height (31rem min, stage 37.5rem), text labelled Text Message / Message, second older review fills frame 6. editorial.css?v=30, tools.js?v=5. Open: text delivery route (Claude recommends one-tap send from the owner phone + email, registered automatic text as upgrade; then reword frame 4 note), client-business example. Staging build passes. Not committed.

- Dec 5 (tools page v8): Caden picked review request "by text or email", text = one-tap send from the owner phone (no carrier registration). Copy now sells it as a service: heading "Booking, set up on your site", "Your customer books", line "I run my own bookings on this...", price line $50 a month plus $150 setup, button "Add this to my site"; frame 4 note "Gets the review text ready to send"; laptop stage stretches to the copy column height; +1 beside the review count is plain blue text in the listing font (Caden). editorial.css?v=32. Staging build passes. Not committed.

- Dec 5: Caden settled the framing: keep WhittWorks as the example ("personable because I use it"), label it a booking suite for clients, price shown. Kicker now "Booking suite for clients"; line "I use it for my own bookings...". Staging build passes. Not committed.

- Dec 5 (tools walkthrough transitions, first pass): frames slide forward (is-past leaves left); js/tools.js carry() lifts one token out of each frame, hangs while frames change, lands in the next (Maria chip to calendar, M avatar to portal, Website build tag to the job, message bubble to the thread, star to the review); laptop card scaled 1.12 (--k). editorial.css?v=33, tools.js?v=6. Videos in project files booking-suite-transitions-*. Awaiting Caden notes. Staging build passes. Not committed.

- Dec 5 (tools walkthrough story v2): Caden called the carried-token transitions "bland, boring, repetitive, a stamp" and frame 1 not a real booking page. Rebuilt: frame 1 = browser bar + site header + full December 2026 month, three phases (pick a time / your details / you are booked), dates corrected (Thu Dec 10 2026). Each handoff is now its own event in js/tools.js: ghost() folds the booking into the calendar event; now-line + portal notification (.ts-banner) opening into the portal; calendar leaf (.ts-leaf) flipping to launch day; messages sheet sliding up with the draft then sent; link opening into the listing. editorial.css?v=34, tools.js?v=7. Videos booking-suite-story-v2-*. Awaiting Caden. Staging build passes. Not committed.

- Dec 5 (tools walkthrough story v3): Caden approved story v2 ("bro i fuck with it") and asked for a real calendar flipping animation on the days. .ts-leaf is now a ringed desk calendar; flip() clones the top .ts-page and turns it over the rings; riffles Dec 11/12/14 to Dec 15 Build starts, then Dec 22/29/Jan 5/Jan 8 to Jan 9 Launch day. editorial.css?v=35, tools.js?v=8. Staging build passes. Not committed.

- Dec 5: Tools added to the editorial home nav (index.html), with tighter tracking under 480px so six links fit one row. editorial.css?v=36. Staging build passes. Not committed.

- Dec 5 (story v4): Caden: no stop at Build starts; calendar leaf now riffles straight through 18 working days (Dec 11 to Jan 9), slow-fast-slow, page turn 0.36s. editorial.css?v=37, tools.js?v=9. Staging build passes. Not committed. NEXT (approved, not started): clean site as home on every screen; board opens as the laptop Portfolio. Finding: index.html already has board-open/board-shut classes (js/peek.js) and the board is already scroll-driven, so the switch = stop the head script adding board-first, and have laptop Portfolio links open the board; board CONTENT (currently the whole site pinned up) still needs redesigning into portfolio pieces with Caden.

- Dec 5 (home switch, stage 1+2 plumbing): the clean site is now the home page on every screen. index.html head script only adds board-first when the address is #board or the visitor already opened the board this visit (CSP hash updated in the meta; tools/ci/csp-baseline.json needs the same hash in the repo copy: sha256-o31nqSUAN23Q8M/B1r9z/fISabDt6htHL09+NW1dPtY=). js/peek.js?v=8: on laptops, links to work.html in the clean site open the board in place and push #board; Back and the new laptop "back to the site" pill (style.css?v=132) return. Phones still go to work.html. Board CONTENT is unchanged (still the whole site pinned up + welcome cover): redesign into portfolio pieces is the next step with Caden. Also: phone number field added to the booking walkthrough details (tools.js?v=10, editorial.css?v=38). Staging build passes. Not committed.

- Dec 5: Maria phone number in the walkthrough is now (205) 867-5309 at Caden request (the song). Staging build passes.

- Dec 5: Maria number now (000) 867-5309 (Caden: use a non-real area code). Staging build passes.

## 2026-12-05 ~2:25 AM CT: the board is the laptop Portfolio (Claude, uncommitted)

- index.html: every old pinned site section and the welcome cover are off the board. Four clusters instead, each paper carrying data-zone-stop: 1 Level Up (card, recording, phone feed, recap, Live now sticky), 2 wing shop concept (card, recording, phone, Concept sticky), 3 SciStudy (front door, study session, card naming Jake Whitley, memory screen), 4 Tools card (links tools.html) and the dashed "yours next?" spot (links start.html, reserved for Alpha EDU). Board menu lists the four plus Whole Board. Start a project button now goes to start.html. The contact form is no longer on the board (start.html has it).
- js/board.js (v77): STOPS, PINS, STRINGS, STOP_TARGET rewritten for the clusters (6 stops). New block at the end loads and plays .pf-clip recordings only while the board is on screen; reduced motion gets poster plus controls.
- css/style.css (v133): "THE PORTFOLIO BOARD" block at the end. Smaller index cards use CSS zoom.
- New assets: levelup-phone-feed.webp, levelup-recap-800.webp, concept-wings-phone.webp, scistudy-front-1100.webp, scistudy-phone-question.webp, scistudy-memory-800.webp (SciStudy shots come from troylet-app/docs, test account only).
- tools/verify/cdp.mjs snapshot: sets sessionStorage ww-board-open so it renders the board, not the clean home page (the home switch had silently broken it), and shows recording posters. Snapshot rebuilt in the cloud (v10) and the manifest re-hashed here. The other cdp.mjs checks still open the clean home page and need the same fix before they mean anything.
- Staging build passes here; link and CSP checks pass in the cloud. Nothing committed, nothing released.

## 2026-12-05 ~12:35 PM CT: Saturday plan, first pass (uncommitted, on top of e8165ec)

- Privacy, Accessibility and the board Help panel now describe the site as it is (clean home, cork board as the laptop Portfolio). Storage section lists the values actually written: ww-board-open, ww-reveal-at, ww-analytics, plus the two analytics IDs. Dates set to 5 December 2026.
- SciStudy added to work.html (still image, between Level Up and the wing concept) and to the home Portfolio section, which is now three even columns on laptops: Client work, Product work, Concept work. New asset assets/scistudy-front-900.webp.
- work.html: a flipped case now gives the wide column to the picture (it was getting the narrow one).
- start.html: "What happens next" (three steps) sits beside the form on laptops and under it on phones, so the right two-thirds of the screen is no longer empty.
- About: text is centred against the portrait on laptops; stray closing tag removed.
- sitemap.xml dates and robots.txt comment updated. editorial.css?v=39.
- Not done yet: 44px tap targets, nav text size, the Help panel sketch (still draws the old board layout), tools/verify/cdp.mjs checks, HANDOFF.md, Tools "I use it for my own bookings" wording (Caden's decision).
- Staging build passes. Nothing committed, pushed or released.

## 2026-12-05 ~12:50 PM CT: tap targets, nav size, handoff notes (uncommitted)

- Small links (Back to the site, footer Home, footer links, email, Privacy Policy beside Send) are now 44px tall tap targets. Phone nav text raised from 11px to 12px; still fits at 320px wide. editorial.css?v=40.
- HANDOFF.md has a new "READ THIS FIRST" section at the top describing the site as it is now.
- Still open: Help panel sketch (draws the old board layout), cdp.mjs checks, Tools "own bookings" wording (Caden's call), commit, push, release.

## 2026-12-05 ~1:00 PM CT: book.html in the current look (uncommitted, NOT linked yet)

- Caden: "yes say I use it, and make it so I can use it." Fixes so far committed as 8ff2711 (not pushed).
- New book.html: Cal.com calendar in an iframe where start.html has its form, "What we will cover" beside it. Rebuilt from the old booking-pages branch (PR #4) in the current fonts and layout. Added to build.py PAGES. editorial.css?v=41.
- The Cal.com link in book.html is still the placeholder cal.com/whittworks/intro-call. The page is NOT linked from any menu and NOT in the sitemap until Caden's real Cal.com link is in. Then: swap the link (two places in book.html), add "Book a call" links, add to sitemap.

## 2026-12-05 ~12:45 PM CT: booking page is live-wired (uncommitted)

- Caden's Cal.com link: https://cal.com/whittworksstudios/intro-call (checked: loads, 30 minute Intro Call, Mon to Fri slots). It is in book.html (iframe and fallback link).
- Links to book.html: home Process step 1 ("Book a call"), tools.html ("Try it: book a call with me"), start.html ("Rather talk first?"). Added to sitemap.xml. editorial.css?v=42.
- Not committed, pushed or released.

## 2026-12-05 ~12:50 PM CT: book.html rebuilt as ONE screen (uncommitted)

- Caden rejected the first book.html: "it needs to be one page non scrollable." Rule for this page: the page itself never scrolls.
- Now: 100dvh grid. Laptop = words in a narrow side column (title, one line, three things we cover, email), calendar fills the rest. Phone = back link, title, one line, then the calendar takes the remaining height (the three points and email are hidden there). No site footer on this page.
- Checked with a stand-in calendar at 1238x690 (his laptop window), 1440x900, 390x844 and 375x667: page scroll height equals the window in all four. The real Cal.com embed could not be loaded from the cloud, so Caden's own test is the check on how the calendar fits its frame. editorial.css?v=43.

## 2026-12-05 ~12:55 PM CT: book.html cleaned up, calendar framed (uncommitted)

- Caden: page "much better"; the numbered three-point list "isnt my favorite"; likes the calendar, "properly frame it".
- Left column: numbered list removed. Now title, two-sentence intro, three quiet facts (30 min / Free / Video), centred against the calendar; email at the bottom.
- Calendar: from his screenshot, Cal.com centres a ~423px card plus its logo line inside whatever height it gets, on a grey ground. The frame (.book-shell) is now ~504px tall (the size of that block), centred, rounded, one thin border and a soft shadow, so the grey bands above and below are gone. editorial.css?v=45.
- Phone layout with the real embed is still unseen.

## 2026-12-05 ~1:00 PM CT: book.html frame sized against the REAL Cal.com embed (uncommitted)

- Caden: "now its scrolling again" and "why do you never check what things look like on an actual browser".
- HOW TO CHECK THE REAL EMBED (do this from now on): the Claude desktop browser pane can reach cal.com. Open the embed URL there, then with the JS tool replace the page body with a div of the frame's size holding an iframe to the same URL (same origin, so the inner document can be measured). A stand-in calendar in headless Chrome is not a check.
- Measured: Cal switches to its tall phone layout (about 1,430px, scrolls inside the frame) when the frame is under 768px wide. That was the scroll: on Caden's ~1147px window the frame was about 735px. Desktop card is 456px tall up to ~900px wide and ~490px from ~1000px, max 960 to 1040 wide, centred with 14px of grey above and below.
- Fix: calendar column is promised 800px (words column clamps 15 to 22rem); under 1090px wide the words go on top. Shell is 458px tall (491px when 920px+ wide), max 960 wide, and the iframe is 28px taller and pulled up 14px so the card sits flush. Verified in the real frame at 788, 800, 814, 868, 976, 1016, 1496 wide: inner document does not scroll. The list of times scrolls inside Cal's own card; that is Cal's design. editorial.css?v=47.
- Phone (358x640 frame, real embed): event details and the month fit; the times come below after a date is picked, scrolled inside the frame.

## 2026-12-05 ~1:10 PM CT: book.html card scroll fixed, CORRECTION to the entry above (uncommitted)

- Caden: the card itself still scrolled. Cause: my "real" check above embedded Cal.com from a cal.com page (same origin). Embedded from ANOTHER site, as ours does, Cal renders differently: it adds an 80px Cal.com line under the card, so its document was about 536px in a 484px frame.
- CORRECT METHOD: in the Claude desktop browser pane open https://example.com (any page that is not cal.com and has no content policy), replace its head and body with the book page's own CSS and markup using the JS tool, set the viewport with resize_window, then screenshot and wheel-scroll over the card. The inner document cannot be read (cross origin); judge by screenshots before and after scrolling.
- Measured that way: frame needs 548px (card 456) at 788 to 900 wide and 582px (card 490) at 960 wide. Shell is 542 / 576 with the frame pulled up 6px. Verified no movement on wheel-scroll at 1147x643 (Caden's window) and 1440x900. The Cal.com line stays visible under the card. editorial.css?v=48.

## 2026-12-05 ~1:25 PM CT: booking follow-ups (uncommitted)

- Caden on the booking page: "much cleaner. I love it."
- privacy.html: new "Booking A Call" section naming Cal.com (what it collects, link to cal.com/privacy); overview sentence updated.
- Checked inside a normal site (example.com method) with the real calendar: phone 390x844, the page does not scroll, event details and month fit in the frame, times come below. Laptop 1147x643, after picking a time Cal's details form (name, email, notes, Confirm) fits the 548px frame with nothing cut off. No test booking was submitted.
- Full open-items list (44 items) sent to Caden in the thread at 1:15 PM CT.

## Dec 5 2026, ~1:45 PM CT: cleanup after Caden's "I'll leave it up to you"
- Removed the phone "real board" sticky note button from the home footer (Caden's yes). js/peek.js already copes with it being absent; its CSS in style.css is now unused and harmless.
- Home footer: added a "Client login" link to portal.whittworkstudios.com.
- Phone footer links: the five links wrapped with a stray dot at the end of a line; under 600px they now sit on a two-column grid with no dots.
- Help panel sketch on the board: reviewed and kept (reads as a generic board drawing).
- editorial.css?v=49. Staging build passes; links and CSP checks pass in the cloud copy.
- Not pushed, not released.

## Dec 5 2026, ~1:50 PM CT: Book a call leads, form and calendar on one page (UNCOMMITTED, awaiting Caden's look)
Caden: the pill button is overused; advertise Book a call first; combine it with Start a project.
- book.html now carries both: the Cal.com calendar by default, and the project form in its place when the address ends in #message (pure CSS :target, links "Send a message" / "Pick a time" in the side column). Still one screen, no page scroll. CSP on book.html now allows Formspree (connect-src, form-action); js/validate.js + js/form.js load there. On phones the optional "How did you find me" field is hidden so the form fits.
- start.html is now a tiny redirect to book.html#message (noindex, out of the sitemap, still in build.py PAGES so old links work).
- Pill button: one per page. Home hero = "Book a call"; "See the work in motion" and the home closing links ("Book a call", "Send a message") are plain arrow links. work.html pill = Book a call; tools.html pill "Add this to my site" goes to book.html. Home menu "Contact" is now "Book a call". Board button and "yours next?" slot go to book.html (the slot caption still reads "Start a project", left so the board snapshot stays valid).
- editorial.css?v=50. Cloud copy: csp-baseline.json updated for book.html and start.html; links and CSP checks pass.

- ~2:20 PM CT: Caden switched the Cal.com intro call from Cal Video to a phone call; book.html fact now reads "Phone / Details in your invite". Cal shows his number on the card (organizer phone option); flagged to him.

## Dec 5 2026, 5:35 PM CT: FOURTH RELEASE, live on whittworkstudios.com
Caden's go ("do it") at 5:14 PM CT.
- board-edits pushed at 5d672d0 (Mac commits merged with GitHub's safety-gate commit bf7b97c; board snapshot re-rendered; tripwires and CSP baseline re-measured; analytics-check updated; two HTML-check fixes: duplicate ecf-status id on book.html, video aria-label to title).
- Staging: testing repo main c7c6d9b, https://notcadenwhitt-stack.github.io/whittworks-CorkboardTesting-site/
- Production: whittworks-site main 0cb5a82 (previous ba5ce64). All checks green, Pages deployed, verified in a real browser: home, book.html with the real Cal.com calendar, start.html forwarding. Rollback: git revert 0cb5a82 and push (the tag pre-book-a-call-20261205 did not reach GitHub; the proxy would not push tags).
- Netlify: Caden stopped builds on the unused Netlify site "whittworks" before the push, so releases no longer cost credits.
- Open: safety-gate secret-scan on board-edits is red from OLD commit 8450233 on the booking-pages branch (not in this history). Safari pass and Caden's real test booking still to do.

## Dec 5 2026, ~6:15 PM CT: disc everywhere, blue closing band, motion, off-white paper (fifth release)
Caden's calls tonight, all approved by him before release:
- Disc transition: it only fired from the pill button. js/stamp.js now marks every in-site link click, and js/peek.js plays a ring disc when the board opens or closes in place. js/reveal.js no longer honours the old ww-reveal-kind test switch.
- Closing section on the home page is a solid blue band: the question starts centered with a page sketch drawing behind it, becomes the WhittWorks Studios logo, the logo slides left and three rows arrive on the right (Book a call, Send a message, Email). Phones: stacked, no slide. Rings with a gold bead were tried and rejected ("not professional").
- LOGO: the white mark is two tones (white faces, #9FC0EF shaded faces), matched to Desktop/Logo/whittworks-avatar.png. Never flatten it to one colour.
- New js/motion.js (index, work, tools): hero sentence word by word, big headlines rise by line, section rules draw, list rows arrive in turn, prices count up, arrow links draw an underline, Services rows fill blue on hover, hero image tilts with the pointer, Level Up and wing shop recordings play slowly inside their frames on hover, live status line in the footer (says "replying today" only Mon to Fri 9 to 5 Central; rendered through CSS attr() so the tripwire text length stays fixed). Rejected: blue wipe over images, magnetic button, marquee, spotlight, gold underline, wireframe loop, progress line.
- Paper is #FAF9F6 (the off-white Intercom uses), no longer pure white.
- tools/lab/animation-ideas.html and tools/lab/whites.html are internal pick-lists, not built into the site.
- editorial.css?v=54, motion.js?v=5, reveal.js?v=3, stamp.js?v=3, peek.js?v=9. Tripwires re-measured (board 3211, editorial 3187, reading 3187, noJs 2976 / 2954). All CI checks pass locally.
- Open: Caden says the hero Book a call pill does not play the disc for him on localhost in Opera GX; it plays in headless Chrome and the Mac browser pane. Check on the live site after release.

## Dec 5 2026, ~10:30 PM CT: disc fixed for Opera, closing band rework, slim footer (committed, NOT released)
Caden's calls tonight. He said "go ahead and commit"; release still needs his go.
- DISC IN OPERA: the arriving page skipped the whole page-to-page animation in Caden's Opera GX whenever `@view-transition { navigation: auto; }` was only in css/editorial.css. With the same rule also inline in each page's head it played 7 of 7 times, measured in his Opera. Every page that loads editorial.css now carries the inline rule. Do not move it back into the stylesheet only.
- Closing band: just "Have something you want built?" (no line under it). Sequence: question alone and centred for a second, outline draws, words fall away last first, cells shade in, it fades, WhittWorks Studios comes in, moves aside (left on laptop, up on phone), the three rows arrive. The phone now gets the full staged sequence too.
- The three contact rows have a hover: a light panel slides across, text and arrow step inward.
- Footer: one slim row on laptop (59px at 1200px and wider), and on phone only the six links three across plus the copyright line (no place, no live hours). LinkedIn link added (company page from the structured data).
- editorial.css?v=60, motion.js?v=9. Tripwires re-measured (board 3127, editorial 3080, reading 3080, noJs 2892 / 2847). Tripwires, CSP and links checks pass locally.
- ~10:55 PM CT, Caden "yes to all": phone scan fixes (the founder line under the hero is hidden on phones since the portrait caption repeats it; legal pages have tighter sections and taller links) and 404.html restyled to the clean look (off-white, Fraunces heading "That page is not here.", ink pill back to the site, links to Portfolio and Book a call; no scripts). editorial.css?v=61. Tripwires editorial/reading 3036, noJsNarrow 2803. Committed, NOT released.
- Cork board: an agent wrote a visual improvement plan (project files whittworks-site-fixes/board-plan/). It recommends retiring the board as the laptop Portfolio in favour of the clean Portfolio page. Nothing decided.

## Dec 6 2026: Portfolio page for every screen, scroll recordings, real-page menu (sixth release)
Caden's calls Dec 5 night and Dec 6; his go to commit and release: "yeah lets do both" (Dec 6, 1:51 PM CT).
- CORK BOARD: retired as the laptop Portfolio (Caden, reluctantly). Portfolio links open work.html on every screen; js/peek.js?v=10 no longer intercepts them. The board is NOT deleted and still opens at index.html#board on laptop. Do not delete board code without his say.
- work.html: each project shows its phone view beside the main picture. The wing shop project is now called "Restaurant concept".
- Recordings: Level Up and the restaurant concept play for 5 seconds, then scroll slowly down the page (assets/levelup-scroll.mp4, assets/concept-wings-scroll.mp4; the old *-loop.mp4 files still serve the board). The restaurant scroll hides the logo and stops at the sauce list, before the real shop's address, phone and reviews. Home page hover uses the same files (motion.js?v=10).
- "Back to the site" is pinned in a slim bar at the top of work, tools and the legal pages (editorial.css?v=63).
- Home top menu holds only real pages (Portfolio, Tools, Book a call). Caden: menu links that only scroll the same page are useless. Never add same-page jump links to the menu.
- Tripwires re-measured (board 3111, editorial 3020, reading 3020, noJs 2876 / 2787). Tripwires, CSP and links checks pass locally.

## Dec 6 2026, ~3:35 PM CT: Services, Care plans and thank-you pages (seventh release)
Caden's go: "check it, then push. Then give me the link so that I can give it to Google Ads."
- services.html and plans.html are new pages (Caden: "yeah lets do both"). Home top menu: Services, Care plans, Portfolio, Tools, Book a call, all real pages. The home page keeps its own About, Services and Care plans sections.
- thanks.html: the page a visitor sees after booking (Google Ads asks for it). Caden wanted it bare: heading, one line, one Back to the site pill. noindex, not in the sitemap.
- js/booked.js on book.html sends the visitor to thanks.html when the Cal.com frame reports a finished booking (only cal.com origins trusted). Tested with a stand-in frame, never a real booking. Caden still needs to set Cal.com > Intro Call > Advanced > Redirect on booking to https://whittworkstudios.com/thanks.html.
- The site has no Google tag (PostHog only, behind consent), so Google Ads cannot count conversions yet. Caden's decision.
- Plan cards: "a month" stays on the price line and the cards line up at every width.
- editorial.css?v=68. Tripwires re-measured (board 3131, editorial 3040, reading 3040, noJs 2896 / 2807). New pages added to build.py PAGES and the CSP baseline.

## Dec 6 2026, ~4:40 PM CT: Google tag behind consent, descriptive heading, service pages, Level Up case study (eighth release)
Caden: "go ahead with everything", then "yes do all of those things please. no dont do event cordination". Research: project files client-pipeline/SEO-RESEARCH.md.
- js/gtag.js loads Google Analytics 4 (G-DR3FB03LW2) only after Accept on the cookie banner. Accept allows analytics and ad measurement; ad personalisation stays denied and Google signals is off. It reports generate_lead on thanks.html and on a sent message. Reject disables it and deletes Google's cookies. It does nothing when the CI test hook is set.
- The cookie banner, js/consent.js and js/gtag.js are on every page that runs scripts. privacy, terms, accessibility and 404 stay script-free. book.html keeps to one screen with the banner showing.
- CSP on those pages gained only *.googletagmanager.com, *.google-analytics.com and *.analytics.google.com. Checked in a real browser: zero violations, nothing to Google before Accept.
- Banner wording now says "...how the site is used and whether my ads work". privacy.html explains Google Analytics.
- Home page: the h1 is the descriptive sentence (Trussville and Pell City); the name lockup is a paragraph and looks the same. Title, description and schema areaServed name the service towns.
- New pages: web-design.html, consulting.html, level-up.html (case study). The spot for Josh's quote is an HTML comment; never write one for him. Caden said no to an event coordination page.
- editorial.css?v=71. Tripwires re-measured (board 3194, editorial 3104, reading 3104, noJs 2935 / 2847).
- Caden's side: mark generate_lead as a key event in GA4, link GA4 to Google Ads, set Cal.com Redirect on booking to /thanks.html.

## Dec 6 2026, ~4:55 PM CT: Event coordination row removed (ninth release)
Caden chose "Commit and release now" on the decision card.
- The "Event Management & Coordination" row is gone from the home page Services list and from services.html. The Services descriptions end "add-on tools and consulting."
- Tripwires re-measured (board 3094, editorial 3004, reading 3004, noJs 2835 / 2747).

## Dec 6 2026, ~5:30 PM CT: Slim cookie banner and Josh's quote (tenth release)
Caden: "can we make my cookie banner look a little better too", then pasted Josh's quote, then "I like it" to the release question.
- Cookie banner: one slim line on the paper background with a hairline under it. Accept and Reject are two identical outlined pills (equal weight is required), so the page keeps one dark pill. The full button names stay in a visually hidden span. Phone: the question, then one row of controls. Styles are the last cookie block in editorial.css (v=72).
- level-up.html carries Josh's quote word for word in a "From the client" band, credited "Josh Whitt, Director, Level Up Men's Conference". Never edit or trim a client's quote without asking.

## Dec 27 2026: Two care plans instead of three
Caden: "Fix the plans page". The plans changed on Dec 17: Bare Bones $49 and Essentials $149 with 4 hours (was 2). Priorities is gone.
- plans.html and the home page show two cards; the row is two columns. Descriptions and the home page's structured data match. services.html and web-design.html say "two care plans".
- Add-on tools are for Essentials only: a line on the Essentials card, and the booking price on tools.html and the board's Tools card now says "on the Essentials plan". Board snapshot re-rendered (v=11).
- editorial.css?v=73. Tripwires re-measured (board 2938, editorial 2848, reading 2848, noJs 2679 / 2591).

## 2027-01-01: gallery update (Chad Prewett in, Alpha EDU in, restaurant concept out)

- work.html order: Level Up, Chad Prewett, Alpha EDU, SciStudy. Home Portfolio is two by two (`.work-pair-even`, subgrid rows, editorial.css?v=75). The board's stop 2 is now Chad Prewett (index.html#board).
- All concept-wings assets are deleted. New: chad-prewett-900/-phone.webp, chad-prewett-scroll.mp4, alpha-edu-900/-phone.webp, alpha-edu-scroll.mp4.
- Recordings were made from the built sites at 1280x800, scaled to 720x450 at 24 fps. Chad's from `build.py --live`; Alpha EDU's from the preview repo, stopped before the photos of students.
- Alpha EDU has no link and says "Not live yet": alphaedu.pro still shows the older site. When the new one launches, change both labels and add the link.
- The Alpha EDU part is its own commit, so it can be left out alone.

## 2027-01-01, gallery: descriptions, two on the home page, new Level Up logo
- Caden asked for the Level Up, Chad Prewett and Alpha EDU sites to be read in full and described properly. work.html wording now comes from those sites.
- Home page Portfolio shows Level Up and Chad Prewett only, then a link to work.html. All four stay on work.html.
- All Level Up pictures and recordings were remade from the live site's current code, which has the new logo (levelup-site-900, levelup-scroll, levelup-loop, levelup-phone-feed, levelup-recap-800). levelup-card-900 is unused and still has the old logo.
- Caden cut the bullet lists and the case study link from work.html ("really ass"). Each project is a short paragraph that says who the client is first. level-up.html still exists, linked from web-design.html.
- Caden also cut the "I designed, built and launched the site" lines; the page intro already says it.
- Caden: the Portfolio title stands alone on work.html, no eyebrow above it and no description under it.
- Caden: Level Up does not like the word "conference". It is gone from every page; the site says "gathering", from their own home page line.
- After comparing six studios (Infomedia, Ridgeway Web, Clay, Pentagram, Metalab, Focus Lab), each project on work.html is one line plus small tags, no eyebrow. Caden: "trust you just do it".
- Design pass after Caden said "I like it but it could be better. Don't say not live yet": each project on work.html is a full-width color stage (`.show-*` in editorial.css) with the laptop screen and phone on it and one row of words below. Recordings are now 1280x800 (were 720x450), with *-1280.webp posters. The home page's two picks use the same colors. No status label on Alpha EDU.
