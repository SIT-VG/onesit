<div align="center">

<h1><a href="https://onesit.app"><img src="public/brand/onesit.svg" alt="OneSIT" width="220" /></a></h1>

A student-built mobile guide to Singapore Institute of Technology.

**[Open onesit.app](https://onesit.app)** · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/SIT-VG/onesit/issues)

[![Checks](https://github.com/SIT-VG/onesit/actions/workflows/checks.yml/badge.svg)](https://github.com/SIT-VG/onesit/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-C72535?labelColor=242327)](LICENSE)

Not affiliated with SIT.

</div>

<p align="center">
  <a href="docs/media/mobile-home.png"><img src="docs/media/mobile-home.png" width="31%" alt="Home with the academic week, assessment countdown and favourite shortcuts" /></a>
  <a href="docs/media/mobile-academic-calendar.png"><img src="docs/media/mobile-academic-calendar.png" width="31%" alt="Academic Calendar with trimester dates, breaks and weekly schedules" /></a>
  <a href="docs/media/mobile-find-your-tribe.png"><img src="docs/media/mobile-find-your-tribe.png" width="31%" alt="Find Your Tribe with three club profiles, search and categories" /></a>
</p>

## Features

- Pin IN4SIT, xSiTe, RBS and other [favourite services](https://onesit.app/services) to Home.
- Check your academic week and [set a countdown](https://onesit.app/more) to assessments or breaks.
- Compare trimester dates, holidays and SIT traditions in the [Academic Calendar](https://onesit.app/academic-calendar).
- Browse [events and announcements](https://onesit.app/events) and open registration forms.
- Search 163 listings by club, programme or Instagram handle in [Find Your Tribe](https://onesit.app/find-your-tribe).
- Check [Punggol Coast bus arrivals and MRT timings](https://onesit.app/transport).
- Download [Brightspace Pulse and MediHub](https://onesit.app/useful-links) or learn to export your timetable.
- Find [counselling, accessibility and financial aid contacts](https://onesit.app/support).
- Send [private feedback](https://onesit.app/feedback), post public suggestions and upvote ideas.

OneSIT saves your preferences in your browser. No OneSIT account is required.

<details>
<summary>More screenshots</summary>

<p align="center">
  <a href="docs/media/mobile-services.png"><img src="docs/media/mobile-services.png" width="31%" alt="Services with search, category filters and starred campus tools" /></a>
  <a href="docs/media/mobile-useful-links.png"><img src="docs/media/mobile-useful-links.png" width="31%" alt="Useful Links with the Voices of SIT Punggol Telegram group and SIT Instagram accounts" /></a>
  <a href="docs/media/mobile-transport.png"><img src="docs/media/mobile-transport.png" width="31%" alt="Punggol Coast MRT first and last train times towards HarbourFront" /></a>
</p>

</details>

[Feedback screenshot](docs/media/mobile-feedback.png) · [Printable feedback QR code](docs/media/feedback-qr.svg)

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
