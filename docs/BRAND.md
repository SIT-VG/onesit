# OneSIT brand decisions

## Current direction

OneSIT is an open-source, student-led companion app. Use a compact light interface with charcoal lettering and red accents, taking the supplied SIT Vanguard wordmark as a visual reference.

Use `public/brand/onesit.svg` in the header, on About and in the README. The supplied wordmark has a white numeral 1 inside the O. Preserve its proportions and keep the tagline separate. Earlier concepts remain in `assets/brand/concepts/` for reference.

## Sidebar and mobile footer

Place “Your campus companion.” under the desktop wordmark. At the bottom of the sidebar, link “A Vanguard Student-led Initiative” to About with a small red arrow. Put the affiliation notice underneath. On phones, place the credit and notice together in the footer beside the About OneSIT link.

## Affiliation notice

Use exactly:

> Not affiliated with SIT.

Do not add a separate independence statement to this notice.

## About screen copy

> OneSIT brings campus services, academic dates and student events into one place.
>
> Not affiliated with SIT.

The owner removed the Vanguard attribution section from About. Keep the app introduction and open-source contribution section. Do not describe OneSIT as an official Vanguard initiative or imply organisational endorsement.

## Wordmark construction

The supplied SVG uses charcoal `#181A20` for One and red `#E42236` for SIT. The letters are paths, so the logo needs no downloaded fonts.

## Browser and app icons

Run `./scripts/create-brand-images.ps1 -IconsOnly` in PowerShell on Windows to regenerate the favicon and install icons from the wordmark’s `One` path. The favicon has a white rim for dark tabs. Install icons have a white background and the maskable version has extra padding. When replacing an existing icon, update its version in `index.html` or `public/manifest.webmanifest` so browsers request the new file.
