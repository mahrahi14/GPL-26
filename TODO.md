# GPL-2026 Delivery ToDo

- [x] **Public GPL-2026 information architecture**
  - Provide separate routes for Home, About GPL, Application, Teams, Players, Fixtures, Results, Points Table, News, Gallery, Rules and Contact.
  - Show Gotergram Premier League, GPL-2026, the tagline “Every Year. One Champion. Pure Cricket.”, venue, organizer, tentative 20 Dec 2026–20 Jan 2027 dates and the official contact links.

- [x] **Single application entry flow**
  - Make `/application` the only public registration entry.
  - Let the visitor choose Apply as Player or Apply as Franchise before opening the corresponding form.
  - Keep the flow mobile-friendly and preserve an explicit back/change-type action.

- [x] **Player application**
  - Collect applicant name, phone, email, address, date of birth/age, player role, batting style, bowling style, experience, jersey size, emergency contact, preferred franchise and required consent.
  - Do not collect NID or birth-registration information.
  - Require the ৳20 fee transaction ID and show bKash/Nagad Send Money instructions for 01613076654 before final submission.

- [x] **Franchise application**
  - Collect owner/manager contact details, proposed team description, home ground, team color and one preferred franchise from The Royals, The Warriors, The Hunters, The Lions, The Sixers and The Fortune.
  - Require the ৳500 fee transaction ID and show bKash/Nagad Send Money instructions for 01613076654 before final submission.

- [x] **Deadline and application records**
  - Automatically lock applications after 15 Dec 2026 23:59 Bangladesh time and show a deadline-closed notice.
  - Persist applications with generated IDs, pending status, payment transaction ID, created/updated timestamps and applicant type.
  - Validate the deadline and required payment fields on the server, not only in the browser.

- [x] **Admin application review**
  - Provide `/admin` for the configured admin identity M A Halim Rahi / mahrahi774@gmail.com.
  - List applications, filter by Player/Franchise and status, inspect details and update Pending/Under Review/Approved/Rejected.
  - Keep authentication and admin checks server-side; do not expose admin data to public routes. The sign-in action starts Manus OAuth, returns to `/admin`, gates the query to the organizer email, and reports load/update failures.

- [x] **Applicant status and approved ID cards**
  - Provide `/application/status` where a Player or Franchise applicant verifies an application with Application ID plus the original mobile number.
  - Show Pending, Under Review, Approved or Rejected status without exposing the record to public listing.
  - Require new Player applications to upload a JPG/PNG/WebP photo up to 2MB, store it privately, and show it only through a signed URL for an approved card.
  - For an approved application, show a printable/downloadable GPL-2026 ID card containing the GPL logo, applicant name, Player/Franchise ID, player photo or franchise logo slot, franchise name and relevant role/owner details.

- [x] **Brand assets and editable placeholders**
  - Use the supplied GPL-2026 logo in the site header/hero/favicon treatment.
  - Keep an empty sponsor-logo section and YouTube placeholder that can be updated later without restructuring the site.

- [x] **Responsive visual system**
  - Apply the chosen Stadium Ledger system: deep navy, electric blue, lime and trophy gold, scoreboard dividers, field stripes and strong mobile hierarchy.
  - Respect reduced motion and ensure forms, nav, cards and tables remain usable on small screens.

- [x] **Diagnostics and delivery**
  - Keep `public/manus-routes.json` synchronized with all public and admin routes.
  - Configure TypeScript diagnostics, run typecheck/build, start the managed dev command, verify key routes and save a canonical checkpoint. Latest repair checks: `pnpm check` and `pnpm build` pass, `/api/health` returns 200, unauthenticated admin API returns 403, and the managed `applications` table is present.
