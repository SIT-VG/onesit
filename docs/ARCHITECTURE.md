# Architecture

## Application

Preact renders a shared shell and routes with preact-iso. Vite prerenders every public page. The service directory is local to the build; the transport page requests bus estimates from ArriveLah in the browser. Only [feedback](FEEDBACK.md) uses a backend, with one Vercel function and a separate Supabase project.

Primary screens share a small bundle. Academic Calendar, Transport, Useful Links, Find Your Tribe, Support & Financial Aid and the newsletter editor are separate dynamic imports. The newsletter parser runs in a worker and never loads on ordinary app pages. The build enforces an initial JavaScript budget of 60 KiB gzip and a CSS budget of 15 KiB gzip, including static imports. The generated `dist/bundle-report.json` records measured bytes.

The build includes the stylesheet and module preload for Academic Calendar, Transport, Useful Links, Support & Financial Aid and [Find Your Tribe](TRIBES.md) in each page's own HTML. This prevents delayed styling without adding those files to Home. The browser requests bus data only while the Bus arrivals panel is visible. See [Transport data](TRANSPORT.md).

Find Your Tribe matches directory listings to profiles by account handle. Shared sports accounts have one route and appear in both categories. The three featured cards stay above the directory. The build writes a separate HTML page for each profile and includes it in the sitemap. Images load locally as students browse.

Useful Links keeps its destinations and guide copy in `src/data/useful-links.tsx` and illustrations in `public/links/`. Update search terms in `src/data/services.ts` when adding a new group or app. The guides work with native HTML disclosure controls. OneSIT does not load third-party feeds, collect credentials or import calendar files.

Support & Financial Aid keeps contact links and the application guide in `src/pages/Support.tsx`. Check [Student Wellness](https://www.singaporetech.edu.sg/life-at-sit/student-wellness), [mindline SIT](https://mindline.sg/sit), [Financial Aid](https://www.singaporetech.edu.sg/admissions/financial-aid), [Contact Us](https://www.singaporetech.edu.sg/contact-us) and the [Office Directory](https://www.singaporetech.edu.sg/contact-us/office-directory) when updating the page. The Estates number came from the project owner. SIT's [matriculation contacts](https://www.singaporetech.edu.sg/admissions/undergraduate/matriculation/contact-us) list it for the IT Helpdesk. Keep that distinction visible.

## Public records

- Services: stable ID, label, description, category, status, local icon and an optional destination. Internal routes stay in OneSIT; external links open separately. Only available entries expose links and favourite controls.
- Academic terms: published start and end dates, year and trimester number. The source and verification date are kept beside the records.
- Catalogue: section ID and title, then entries with stable IDs, titles, summaries, organisers, displayed dates and venues, local poster paths, preview paths, image dimensions, addition dates and labelled external actions. Home and Events use `currentCatalogue` to filter the same `src/data/catalogue.json` records in newsletter order. Optional `registrationCloses` and `endDate` fields use Singapore calendar dates. Individual actions may have a `closesOn` date. Empty event sections disappear, and Announcements retains the three newest `addedOn` dates. Registration and other action URLs come from the newsletter or decoded poster QR codes.
- Newsletter review exports: dated event summaries with timezones, source URLs and optional registration deadlines. These are a separate format used by the local review tool, not the displayed catalogue.

School service icons are original category illustrations. They are checked-in SVGs, including the greyed-out future services. No favicon service or third-party image host is contacted by a visitor.

## Preferences and dates

Services, Find Your Tribe and Home remember the last result opened in each list in memory. On return the router restores the search, filter, open groups, scroll position and focus. Search terms stay out of shared URLs and persistent storage. A full reload starts a new session.

Home and Academic Calendar share the trimester strip. More orders the saved dates by date and labels each with its published trimester. Changing a draft does not move the inputs while someone is typing.

The traditions list selects the trimester containing full weeks of that month. Its highlight includes the partial weeks at both ends within that trimester. In particular, January belongs to trimester 2 and August to trimester 3. Choosing another year or trimester clears the month selection.

The [SIT and joint degree calendar](https://www.singaporetech.edu.sg/admissions/undergraduate/academic-calendar-sit-and-joint-programmes) supplies all nine term boundaries in `src/data/calendar.ts`. The calendar at `/academic-calendar` builds inclusive Monday to Sunday ranges from those boundaries. Home uses the same boundaries for its week and countdowns. The public calendar does not apply personal overrides.

When adding a year, check the schedule against SIT, update the verification date and transcribe the holiday marks by term ID and week in `src/data/academic-calendar.ts`. A week may have both marks. Verify any change to the 18, 17 and 17-week pattern before extending the tests.

The traditions list uses typical months. The [Singapore University Games](https://www.ntu.edu.sg/life-at-ntu/student-life/student-activities-and-engagement/sports/sports-excellence/sunig) run across September and October. The [Institute-Varsity-Polytechnic Games](https://www.ntu.edu.sg/life-at-ntu/student-life/student-activities-and-engagement/sports/sports-excellence/ivp) usually take place in January. Fixtures vary by sport and year. The Club Fair name follows [SIT's first-year programme](https://www.singaporetech.edu.sg/life-at-sit/life-campus).

`onesit.preferences.v1` stores favourites, date overrides and the selected countdown in localStorage. The reader validates the version and filters invalid service IDs and dates. Home shows the current period or the next one during study weeks. A manual choice persists until the current period ends or the next one starts. Older preferences keep their favourites and dates and use automatic selection. Corrupt data returns defaults. Unavailable storage leaves changes in memory and shows a warning in settings. Tabs receive storage events.

Academic calculations use calendar days in Asia/Singapore, including week 7 as recess, week 14 as final assessment and subsequent weeks as the break. A 30-second check and a visibility-change check refresh the date after midnight or device suspension. Unpublished periods do not invent a week number. Days left include today and the final day of the period. Personal dates replace their respective target and never display a negative countdown.

The same clock updates catalogue expiry. A dated deadline remains visible through that Singapore date. The static HTML records its Singapore date in `data-catalogue-day`. Preact first matches that list, then checks the current date. This keeps posters and links paired with the correct entries when a registration deadline passes between builds. Capacity-based closures and undated forms still need review because OneSIT does not poll organisers' registration forms.

## Publication and privacy

The newsletter tool has no GitHub token or upload endpoint. It reads the local file, extracts inert content and exports only the allowed event fields. The catalogue and selected posters are published through a reviewed repository change followed by a static deployment. Raw emails and recipient metadata remain private. Home uses lazy thumbnails linked to the entry ID on Events. Events loads its first preview eagerly and the rest lazily. Full originals load only when opened. Existing school websites control their own authentication and loading speed.

## Dependency audit

At initial setup, production dependencies passed `npm audit --omit=dev`. The full development-tree audit reported the picomatch ReDoS advisory GHSA-fc5q-39xc-vjpf through build and lint tools. The latest available picomatch was still 4.0.7, within the affected range. Do not force-downgrade the framework to satisfy an audit suggestion. Track the upstream fix and rerun the audit when updating tooling; the build service is not exposed to visitors.
