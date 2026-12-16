# OneSIT validation

Validation records through 16 December 2026, using production builds.

## Academic Calendar and club achievements, 16 December 2026

- TypeScript, ESLint, all 51 logic tests and the production build passed. All 53 applicable browser tests passed. The optional private newsletter test was skipped.
- Checked the 16 recurring traditions. SUniG appears in September and October. Selecting IVP Games in January opens Trimester 2.
- Verified 22 results across 20 club profiles, including nine with SUniG results. All 150 profiles passed layout checks at 320 and 390 pixels.

## Native feedback, 15 December 2026

- TypeScript, ESLint, 31 logic tests and the production build passed. All 32 applicable browser tests passed. The optional private newsletter test was skipped.
- Checked the empty form, public board and moderation view at 320, 390, 768, 1024 and 1440 pixels. The automated accessibility checks reported no violations or horizontal overflow.
- Verified two synthetic messages in the separate feedback database. The private item stayed out of the public list. The public item appeared immediately. Repeat votes counted once and removing the vote worked. Private reads, status changes and deletion required the moderator key. Both messages were removed after testing.

## Academic Calendar, 15 December 2026

- TypeScript, ESLint, 28 logic tests and 28 applicable production browser tests passed. The private newsletter test was skipped.
- Compared the rendered date ranges with all 156 weeks and 31 holiday-marked weeks on [SIT's calendar](https://www.singaporetech.edu.sg/admissions/undergraduate/academic-calendar-sit-and-joint-programmes). All matched. Tests cover the 2028 leap day, Singapore midnight at a trimester boundary, the saved Home shortcut, keyboard navigation and the 14 month-only traditions.
- Checked 12 widths from 320 to 1920 pixels. The first accessibility pass identified six buttons with mismatched labels. After using the visible text for each name, axe reported no violations for all three years across five screen sizes. The page audit found no failures or warnings across 14 routes.
- On the third visual pass the throttled phone recorded a 1.12 second largest contentful paint, zero layout shift and 60 frames per second while scrolling. Reduced motion left all text visible. The browser action tests verify that selecting October from a different trimester highlights its five overlapping weeks in AY2025/26, and that clearing the highlight returns focus to the selected trimester.

## SIT Timetable Grabber for Chrome, 15 December 2026

- TypeScript, ESLint, 26 logic tests and 25 browser tests passed. The optional private newsletter test was skipped.
- The [Chrome extension listing](https://chromewebstore.google.com/detail/sit-timetable-grabber/cnffedmfildfgejcckjcmhabbdkpcibh) confirms the ICS export format. The guide follows the four controls in the supplied screenshots. The diagram omits class records and staff names. No extension was installed and no credentials were used.
- Tested the expanded guide between 320 and 1920 pixels at nine widths. No horizontal overflow, browser errors, missing images, background requests to external sites or automated WCAG A/AA violations were detected. The production build contains the Chrome Web Store and IN4SIT links. Initial downloads measured 21.6 KiB of compressed JavaScript and 6.6 KiB of compressed CSS.

## Support & Financial Aid, 15 December 2026

- TypeScript, ESLint, all 26 logic tests, the production build and 24 browser tests passed. The optional private newsletter test was skipped.
- Checked the support page at widths of 320, 360, 390, 430, 768, 1024, 1160, 1440 and 1920 pixels with both guides open. No horizontal overflow, missing images, external requests, browser errors or automated WCAG A/AA violations were detected. Visible links and controls reached 44px in height.
- Verified topic shortcuts, Services search results, saving the full page to Home and keyboard access. Tests inspected phone and email destinations without calling or sending messages. The initial bundle measured 21.5 KiB of compressed JavaScript and 6.6 KiB of compressed CSS.

## Find Your Tribe, 15 December 2026

- TypeScript, ESLint, 28 logic tests and the production build passed. All 29 applicable Chromium tests passed. The optional private newsletter test was skipped.
- Checked the Vanguard room caption, the order of the four event photos and the gallery layout at 13 widths. All larger photos loaded. The browser test opens the festival photo by keyboard and checks caption alignment across one, two and four columns. All three profiles omit expired forms.
- Checked Services, the directory and the three profiles at 320, 390, 768, 1024, 1440 and 1920 pixels. No horizontal overflow, missing images, browser errors, external requests or automated WCAG A/AA violations were detected. The tested links and disclosure controls measured at least 44px high.
- Verified service order, the inactive cards, all ten categories, 163 listings, five programme clusters, search, a keyboard-opened category, profile navigation, links and the two committee lists. The [profile sources](TRIBES.md) include the groups' posts and the basis for the course labels.
- The initial bundle measured 21.9 KiB of compressed JavaScript and 6.6 KiB of compressed CSS. The directory and profile data load separately. Home and Services do not download committee artwork or event photos from club profiles.

## Useful links, 15 December 2026

- The production build passed TypeScript, ESLint, 24 logic tests and 18 browser tests. The optional private newsletter test was skipped. Services search opens the matching section. The saved Home shortcut opens the whole directory.
- All three guides were opened at widths of 320, 390, 768, 1024, 1440 and 1920 pixels. There were no horizontal overflows, missing images, external requests, browser errors or automated WCAG A/AA violations. The main controls measured at least 44px high. Keyboard and reduced motion checks passed.
- Initial downloads measured 20.5 KiB of compressed JavaScript and 6.6 KiB of compressed CSS. Useful links loads its own script, stylesheet and four local illustrations. A throttled phone test recorded a 1.11 second largest contentful paint and zero layout shift.
- Public profile titles confirmed all five Instagram accounts and the Telegram invitation. No group was joined. Both app store listings were checked for each app. [Howden](https://www.howdengroup.com/sg-en/cover/howden-medihub-members) confirms how to check clinic coverage and show the card. The $5 amount is a student report. The guide directs students to their individual cover.
- Testing with a different Singapore date from the build exposed a catalogue mismatch. The regression check verifies the correct event link after the 6 December deadline.
- All eight public pages have distinct descriptions. The social preview image returned HTTP 200 and a missing page returned HTTP 404. Chromium recorded both page entry and exit animations on the return to Services.

## Functional checks, 4 December 2026

- TypeScript, ESLint, 24 logic tests and the production build pass.
- All 15 applicable browser tests pass locally; the optional private newsletter fixture test was skipped. The suite covers phone layouts, services, favourites, academic dates, countdown persistence, catalogue sections, Singapore midnight expiry, keyboard poster opening, external action buttons, newsletter imports/exports and transport states.
- Home and Events each render nine entries on 4 December: three internal items, three external events and three announcements. All six December items are included. The still-open art;SITry feedback form and YMUN registration remain, with Kin Teck Tong as the third announcement. Empty SITeQuests navigation is omitted.
- All nine previews decode successfully. All nine original poster URLs return HTTP 200. Originals are not requested until opened.
- Raw newsletters and local review files remain outside the repository.
- The nine items contain ten action links. The action test checks HTTPS URLs, 44px touch height, new-tab behaviour and keyboard activation. Its external destination is intercepted locally, so no form is submitted.
- Three QR codes were decoded from the December posters. Public registration pages, the grant application, the ticket page and the retained feedback form were checked read-only. Cajon registration requires school sign-in and could not be inspected beyond that screen. The linked SPF PDF also requires school access. Deadlines and source differences are recorded in the newsletter maintenance guide. HTTP success alone does not establish that a form still accepts responses.
- Synthetic tests verify that registration cutoffs take priority over future event dates, undated forms do not acquire invented deadlines, individual pre-order links expire separately and a fourth announcement removes the oldest from view.
- The sidebar location label is `SIT Punggol`.

## Layout and accessibility

The refreshed Home and Events catalogue was checked at 320, 390 and 1440 pixels. Neither page has horizontal overflow, browser errors or WCAG A/AA violations. Section links scroll to their headings. Keyboard activation opens the original poster in a new tab. The phone section control fits the three current sections in two rows.

The README Home screenshot was refreshed on 4 December. Both README images retain matching 780 by 1688 source dimensions and aligned 280 by 606 display bounds.

Earlier section-bar validation covered 320, 390, 595, 768 and 1440 pixels. Labels fitted without clipping, all four then-current links worked with Enter, and touch targets were at least 46px high. Hover, keyboard focus and reduced-motion states were captured and checked. Counts remain hidden below 360px to preserve label space.

Two fresh reviews of the section bar found no blocking faults. The final control-specific scores were Design 7.5, Usability 8.0 and Responsive design 8.5, based on the screenshots and interaction measurements.

The first visual review led to dates appearing before descriptions, a two-column arrangement for phone section links, and moving the coming-soon link after the catalogue. A fresh second critic found no release-blocking layout fault and scored the interface 6.75/10. This is an agent estimate, not an official Awwwards assessment. The catalogue keeps the reviewed newsletter wording and original posters, including source inconsistencies, in accordance with the owner's request for no review comments.

## Performance

- Initial JavaScript: 20.1 KiB gzip. CSS: 6.6 KiB gzip.
- The newsletter parser remains outside the normal app download.
- The nine WebP previews total 391,546 bytes (about 382 KiB). The first preview loads eagerly with high priority; the others load lazily. Original posters are separate files. Eight unused images were removed in this update.
- Before this catalogue refresh, a local cold-load check with 4x CPU slowdown, 1.6 Mbps download and 150ms latency measured Home LCP at 1,608ms and Events LCP at 1,780ms. CLS was below 0.001 on Home and zero on Events.

These are local laboratory measurements, not field performance guarantees. GitHub Actions repeats the build, logic checks and browser suite on each push.

## Transport release

- Live browser checks confirmed the ArriveLah feed works under the deployed security policy. Bus and MRT views have no horizontal overflow or WCAG A/AA violations at 320, 390 and 1440 pixels.
- Synthetic tests cover Scheduled/Estimated labels, minute rounding, malformed and empty feeds, expired predictions, offline recovery, stale snapshots, polling while hidden, tab switching, keyboard navigation and adding the internal transport route to home favourites.
- The transport chunk adds approximately 3.6 KiB gzip of JavaScript and 1.3 KiB gzip of CSS only when needed. Its CSS and module are linked in the transport page's initial HTML to avoid a delayed style change; they are not added to Home.
- On a local cold load with 4x CPU slowdown, 1.6 Mbps download and 150ms latency, Home LCP was 1,620ms with CLS zero. Transport LCP was 1,000ms with CLS 0.030; live bus estimates appeared after 1,427ms.
- The MRT panel shows the official timetable, not a simulated live arrival countdown. No API keys, geolocation, backend or new runtime packages were added.

## Anonymous feedback, 19 November 2026

- Home includes a 72px-high feedback link directly below the shortcuts. Its official Slido favicon is stored locally (1,308 bytes). No Slido code or API calls load on Home.
- Two visual passes cover 320, 390, 768, 1440 and 1920 pixels, plus hover, press, keyboard focus and reduced motion. No overflow, page errors or WCAG A/AA violations were found.
- Tab navigation reaches the link after the skip link and existing controls, with a visible 3px outline. Enter opens the exact supplied Slido URL in a new tab. This activation check intercepts the destination locally and does not submit feedback. The live Slido composer was separately checked and showed an optional name field.
- The final local cold-load measurement with 4x CPU slowdown, 1.6 Mbps download and 150ms latency gave Home LCP of 1,552ms and CLS below 0.001. The static audit reports zero failures and zero warnings.
- TypeScript, ESLint, all 19 logic tests, the production build and all 14 applicable browser tests pass. The private newsletter fixture test was skipped for this run.
- The README Home preview was refreshed; both images retain matching 780 by 1688 source dimensions and aligned display bounds.
- Two separate visual reviewers assessed the feedback control. The first prompted naming Slido in its visible supporting text. The final review found no blockers and scored the control 7.45/10 overall, with usability, accessibility, performance and responsive design at 8/10. This is an agent estimate, not an official Awwwards score.
