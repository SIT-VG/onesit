<div align="center">

<h1><img src="public/brand/onesit.svg" alt="OneSIT" width="240" /></h1>

A mobile website for SIT services, academic dates and student events.

[![Checks](https://github.com/holsoma/onesit/actions/workflows/checks.yml/badge.svg)](https://github.com/holsoma/onesit/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-C72535?labelColor=242327)](LICENSE)

[Open OneSIT](https://onesit.vercel.app) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/holsoma/onesit/issues)

**Not affiliated with SIT.**

</div>

<div align="center">
<img src="docs/media/mobile-home.png" alt="OneSIT home with one countdown and favourite service icons" width="280" height="606" />
<img src="docs/media/mobile-coming-soon.png" alt="Coming-soon services with grey icons and status labels" width="280" height="606" />
</div>

- Shortcuts to IN4SIT, xSiTe, RBS, Campus Map, Student intranet, Academic calendar and ReadyTalent, with favourites on Home.
- The current academic week and one selectable countdown for Final assessment, Trimester break or Recess week, with personal date overrides.
- An anonymous feedback link below the home shortcuts opens Slido for comments on any topic.
- Punggol transport shows bus estimates for Punggol Coast Interchange and official first/last MRT train times towards HarbourFront. Bus times refresh every 30 seconds; live MRT countdowns are not available.
- What’s Happening groups current entries into internal events, external events and announcements. Known registration deadlines are checked in Singapore time, and Announcements keeps the latest three items. Select a poster to open the original image.
- Favourites, the countdown choice and personal dates are saved in this browser. OneSIT requires no account; school services handle their own sign-in.
- A separate newsletter tool reads `.msg` files and embedded images locally, then exports event summaries for review. Catalogue publication is a separate manual step.

Cates, Wholesome, MediHub, campus facilities and useful links are listed as coming soon. Android packaging is planned.

The catalogue was updated on 4 December 2026 with nine entries and their posters, including all six items from the December issue. Still-open older entries are retained, and announcements are limited to three. Raw newsletters, email metadata and local review files are excluded from the public repository.

## Development

Built with Preact, Vite and TypeScript. Pages are generated as static HTML at build time.

Use Node.js 22.12 or later:

```sh
npm ci
npm run dev
```

Run `npm run check` for type checking, linting, logic tests and a production build. Build output is written to `dist/`. Pushes to `main` deploy to Vercel.

[Setup and browser tests](docs/SETUP.md) · [Architecture](docs/ARCHITECTURE.md) · [Transport data](docs/TRANSPORT.md) · [Newsletter maintenance](docs/NEWSLETTERS.md) · [Design](DESIGN.md) · [Brand](docs/BRAND.md) · [Validation](docs/VALIDATION.md)

OneSIT is an open-source, student-led app piloted by a member of SIT Vanguard. Its wordmark pays homage to SIT Vanguard. School service icons are original category illustrations. The feedback button uses [Slido's favicon](public/services/ATTRIBUTION.md).

Application code and original assets use the [MIT licence](LICENSE). Third-party names and material retain their respective rights.
