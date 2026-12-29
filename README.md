<div align="center">

<h1><a href="https://onesit.app"><img src="public/brand/onesit.svg" alt="OneSIT" width="220" /></a></h1>

A student-built mobile guide to Singapore Institute of Technology.

**[Open onesit.app](https://onesit.app)** · [Proposed additions](#proposed-additions) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/SIT-VG/onesit/issues)

[![Checks](https://github.com/SIT-VG/onesit/actions/workflows/checks.yml/badge.svg)](https://github.com/SIT-VG/onesit/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-C72535?labelColor=242327)](LICENSE)

Not affiliated with SIT.

</div>

<p align="center">
  <a href="docs/media/mobile-home.png"><img src="docs/media/mobile-home.png" width="31%" alt="Home with the trimester break countdown, favourite shortcuts and What’s Happening" /></a>
  <a href="docs/media/mobile-academic-calendar.png"><img src="docs/media/mobile-academic-calendar.png" width="31%" alt="Academic Calendar with trimester dates, breaks and weekly schedules" /></a>
  <a href="docs/media/mobile-find-your-tribe.png"><img src="docs/media/mobile-find-your-tribe.png" width="31%" alt="Find Your Tribe with this week’s featured clubs, search and categories" /></a>
</p>

## Features

- Pin IN4SIT, xSiTe and other [favourite services](https://onesit.app/services) to Home.
- Check room availability and book a space in [RBS](https://rbs.singaporetech.edu.sg/).
- Track your academic week, upcoming assessments and days left in each break.
- Compare trimester dates, holidays and SIT traditions in the [Academic Calendar](https://onesit.app/academic-calendar).
- Browse [events and announcements](https://onesit.app/events) and open registration forms.
- Explore 150 profiles in [Find Your Tribe](https://onesit.app/find-your-tribe). Two clubs join SIT Vanguard in the [weekly selection](docs/TRIBES.md#featured-this-week) every Monday.
- Check [Punggol Coast bus arrivals and MRT timings](https://onesit.app/transport).
- Download [Brightspace Pulse and MediHub](https://onesit.app/useful-links) or learn to export your timetable.
- Find [counselling, accessibility and financial aid contacts](https://onesit.app/support).
- Post [anonymous public feedback](https://onesit.app/feedback) and upvote suggestions.

OneSIT saves your preferences in your browser. No OneSIT account is required.

<details>
<summary>More mobile screenshots</summary>

<p align="center">
  <a href="docs/media/mobile-services.png"><img src="docs/media/mobile-services.png" width="31%" alt="Services with search, category filters and starred campus tools" /></a>
  <a href="docs/media/mobile-useful-links.png"><img src="docs/media/mobile-useful-links.png" width="31%" alt="Useful Links with the Voices of SIT Punggol Telegram group and SIT Instagram accounts" /></a>
  <a href="docs/media/mobile-transport.png"><img src="docs/media/mobile-transport.png" width="31%" alt="Punggol Coast MRT first and last train times towards HarbourFront" /></a>
</p>

<p align="center">
  <a href="docs/media/mobile-spotlight.png"><img src="docs/media/mobile-spotlight.png" width="31%" alt="Announcements and SITizen Spotlight stories above the Vanguard credit and About link" /></a>
  <a href="docs/media/mobile-feedback.png"><img src="docs/media/mobile-feedback.png" width="31%" alt="Anonymous feedback form with a category selector and public posting notice" /></a>
  <a href="docs/media/mobile-about.png"><img src="docs/media/mobile-about.png" width="31%" alt="About OneSIT with planned campus facilities and a link to book rooms" /></a>
</p>

</details>

<details>
<summary>Desktop screenshots</summary>

<p align="center">
  <a href="docs/media/desktop-home.png"><img src="docs/media/desktop-home.png" width="96%" alt="Desktop Home with the OneSIT sidebar, shortcuts, academic countdown, events and SITizen Spotlight" /></a>
</p>

[More and academic date settings](docs/media/desktop-more.png) · [About OneSIT](docs/media/desktop-about.png)

</details>

[Feedback screenshot](docs/media/mobile-feedback.png) · [Printable feedback QR code](docs/media/feedback-qr.svg)

## Proposed additions

**Campus Facilities** is the next planned service. You can help build the guide one location at a time.

| Planned feature | How you can help |
| --- | --- |
| Lectorial rooms | Match a lectorial number to its block, floor and room number. |
| Showers and other facilities | Mark showers, studios, sports facilities and printing points by block and floor. |
| Campus offices | Confirm locations and opening hours for the IT Helpdesk, Office of SITizen Experience (OSE) and Alumni Base Station. |
| Study spaces by block | List places for quiet study or group work and note whether they need a booking. |
| Room availability | Identify bookable rooms and share official links for checking available times. |

**GPA Calculator** is listed as coming soon under Study. The proposed tool would use module grades and credits to estimate trimester and cumulative GPA. You can help by sharing worked examples with fictional grades and credits.

[Check open issues](https://github.com/SIT-VG/onesit/issues) before starting. Comment on a matching issue or [share a location or suggestion](https://github.com/SIT-VG/onesit/issues/new?template=feature.yml). Include a public map or source if available. Leave out personal timetables and booking details.

You can also [update club profiles and results](docs/TRIBES.md) or [add campus events](docs/NEWSLETTERS.md). See the [contribution guide](CONTRIBUTING.md) for pull requests.

## Run locally

Use Node.js 22.12 or later. OneSIT uses Preact, Vite and TypeScript.

```sh
npm ci
npm run dev
```

Run `npm run check` to check types, lint, run tests and build the static site in `dist/`.

The [newsletter tool](docs/NEWSLETTERS.md) processes email files locally for review.

[Setup and browser tests](docs/SETUP.md) · [Architecture](docs/ARCHITECTURE.md) · [Transport data](docs/TRANSPORT.md) · [Club profiles](docs/TRIBES.md) · [Design](DESIGN.md) · [Brand](docs/BRAND.md) · [Validation](docs/VALIDATION.md)

## Credits and licence

A member of SIT Vanguard piloted OneSIT. The wordmark draws on SIT Vanguard’s identity. OneSIT uses original service icons.

The [MIT licence](LICENSE) covers the application code and original assets. Third-party names and materials retain their respective rights.
