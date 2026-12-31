# OneSIT instructions

Use UK English. Do not use em or en dashes in visible copy. Use clear, direct and concrete language.

Read PRODUCT.md, DESIGN.md and docs/BRAND.md before changing the interface. This is a mobile companion app built with Preact and Vite. Keep the first download small. Do not replace it with a marketing landing page or introduce a server, login or calendar integration.

Allow only Vercel Web Analytics on the free tier for aggregate visitor and page view counts on the production site. Exclude development, previews, feedback, moderation, newsletter tools and unknown routes. Strip query strings and fragments. Never track individuals, searches, shortcut clicks, preferences, form contents or custom events. Keep the About privacy notice and analytics tests up to date.

The affiliation notice is exactly: Not affiliated with SIT.

Coming-soon services must stay visible in Services with local icons, grey styling and a clear status. They have no live destination or favourite action. Maintain readable label contrast.

Run npm run check. For interaction changes, test the production build in a browser. Keep raw .msg files and private test inputs out of the repository. Use synthetic fixtures in tests.
