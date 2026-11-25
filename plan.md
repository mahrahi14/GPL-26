# GPL-2026 Website Plan

## Product direction
Gotergram Premier League (GPL-2026) is the official, mobile-first digital home for a recurring cricket tournament in Gotargram, Zakiganj, Sylhet. The first public release focuses on clear tournament information and a single `/application` intake flow that routes visitors to Player or Franchise applications.

## Required behavior
- Brand: Gotergram Premier League; season name GPL-2026; tagline “Every Year. One Champion. Pure Cricket.”
- Tentative tournament dates: 20 December 2026 to 20 January 2027.
- Application deadline: 15 December 2026 at 23:59 Bangladesh time; the public application flow must automatically lock after the deadline and show a clear closed notice.
- Venue: Gotargram West Field; location: Gotargram, Zakiganj, Sylhet.
- Organizer: Alor Dishari Islami Jubo Sangathan.
- Six selectable franchises: The Royals, The Warriors, The Hunters, The Lions, The Sixers, The Fortune.
- Player application fee: ৳20; Franchise application fee: ৳500.
- Payment: bKash/Nagad Send Money to 01613076654, with Transaction ID required before final submission.
- No NID or birth-registration collection.
- Contact: hello@gpl-bd.live, Facebook link supplied by owner; YouTube placeholder retained for later.
- Admin: one protected admin, M A Halim Rahi / mahrahi774@gmail.com.

## Implementation approach
- Stack: React + Vite + Tailwind for the browser, Express + tRPC + Drizzle for server/database.
- Database tables: applications plus supporting content-ready structure for teams, fixtures, results and news seed data. Store applicant type, contact, cricket profile, chosen franchise, payment transaction ID, status and timestamps.
- Public routes: `/`, `/about`, `/application`, `/teams`, `/players`, `/fixtures`, `/results`, `/points-table`, `/news`, `/gallery`, `/rules`, `/sponsors`, `/contact`.
- Admin route: `/admin`, protected with the starter Manus session and admin email check; provide application review, status changes, CSV-style detail viewing, and future content placeholders.
- The first release uses the supplied GPL logo from `/manus-storage/GPL_2026_cricket_logo_design_9d439dc0_2K_6bcf2070.jpg`; sponsor upload is intentionally left as an editable empty state.
- Use Bangladesh-time deadline logic in the server and client; server validation is authoritative.
- Preserve future YouTube and sponsor content slots without blocking the first release.

## Design system

### Alternative directions considered
- **Stadium Ledger** (0.07): dark scoreboard surfaces, electric blue, lime and trophy gold, with editorial match-data rhythm.
- **Riverbank Cricket Club** (0.06): warm paper, moss green and terracotta with a heritage editorial feel.
- **Night Match Broadcast** (0.08): almost-black canvas, cyan lights and condensed broadcast typography.

### Chosen direction: Stadium Ledger
- **Design Movement:** contemporary sports editorial fused with scoreboard instrumentation; fast to scan, grounded in local community energy.
- **Core Principles:** hierarchy before decoration; facts are surfaced as scorecards; energetic accents are used as signals; every interaction should feel like moving from fixture card to match day.
- **Color Philosophy:** deep ink/navy creates the night-stadium base, electric blue carries the GPL mark, lime signals live/available actions, and trophy gold reserves prestige for champion and fee cues.
- **Layout Paradigm:** asymmetric split-screen hero and staggered editorial sections rather than a centered dashboard grid; content rails shift between full-bleed color bands and compact cards.
- **Signature Elements:** diagonal field-stripe motifs, slim scoreboard dividers, and a recurring trophy-gold “GPL-2026” pill.
- **Interaction Philosophy:** clear CTAs, visible status, short forms in steps, and no ambiguous submit state; locked deadline must be unmistakable.
- **Animation:** restrained lift/shine on cards, count-up or slide-in for stats, and a subtle moving stripe only in the hero; respect reduced-motion preferences.
- **Typography System:** use a Bengali-capable sans-serif stack with bold display weights and compact uppercase English labels; body copy remains highly readable on mobile.
- **Brand Essence:** a local cricket league that feels organized, competitive and proudly rooted in Gotargram; personality: spirited, trustworthy, community-first.
- **Brand Voice:** direct, warm and match-ready. Example CTA: “আবেদন শুরু করুন”; microcopy: “আপনার দল, GPL-এর মঞ্চে।”
- **Wordmark & Logo:** preserve the supplied trophy/bat/ball GPL mark as the visual anchor; never redraw or replace it with plain text.
- **Signature Brand Color:** GPL electric blue `#0AA8F5`.

## Project structure
- `client/src/App.tsx`: route map and shell.
- `client/src/pages/`: public pages, application flow and admin view.
- `client/src/components/`: navigation, layout, status cards and reusable form controls.
- `client/src/index.css`: theme tokens, responsive layout and Stadium Ledger motifs.
- `server/routers.ts`: public application/config queries and protected admin mutations.
- `server/db.ts`: application persistence and admin/content queries.
- `drizzle/schema.ts` + `drizzle/*.sql`: persistent schema and migration history.
- `public/manus-routes.json`: complete page route manifest.

## Serving and delivery
- Development runs through the platform-managed `pnpm dev` process on port 3000.
- Database-backed forms are served by the managed server/database capability.
- The current project canonical repository is Manus-managed; GitHub connection and Hostinger DNS mapping remain a later owner-controlled deployment step.
