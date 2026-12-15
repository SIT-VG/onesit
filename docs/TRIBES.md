# Find Your Tribe

Reviewed on 15 December 2026. OneSIT shows a saved directory and three profiles. It makes no background requests to Instagram. Opening a logo or a post takes the reader to Instagram.

## Directory

[Find Your Tribe at SIT](https://www.singaporetech.edu.sg/life-at-sit/find-your-tribe) supplies the groups, programme clusters and Instagram destinations in `src/data/club-directory.ts`. The 163 listings include Vanguard under Leadership. Some sports have both a varsity team and a recreational club with the same account. Keep both listings.

## Profile and image sources

The profile pictures, photographs and committee artwork in `public/tribes/` belong to their respective creators. OneSIT's MIT licence applies to the code. The Instagram accounts and posts in `src/data/tribes.ts` supply the logos, activity covers and committee introductions.

- [SIT Vanguard](https://www.instagram.com/sit.vanguard/) keeps its [Linktree](https://linktr.ee/sit.vanguard). The supplied AY26/27 programme slides describe its work. The room photo, caption and four event photos were supplied separately. Show Odyssey ’26 first, followed by New Leaders’ Briefing (NLB), SAms Orientation and PDD Opening Festival. Vanguard has no EXCO.
- [IEEE SIT Student Branch](https://www.instagram.com/ieee.sit/) supplies the bio and [2026 introductions](https://www.instagram.com/ieee.sit/p/DTolRyxE4tO/). Link directly to Telegram because the branch's Linktree still lists the AY25/26 membership form. The industry visit was a [joint post with EPE SMC](https://www.instagram.com/sitepesmc/p/DaRe-kgE8Df/).
- [Communication and Digital Media SMC](https://www.instagram.com/sit_cdm/) supplies the [mission statement](https://www.instagram.com/sit_cdm/p/DTugxM0k_HI/), [Day One reel](https://www.instagram.com/sit_cdm/reel/DdlaoDNTpv3/) and ten individual introductions. The profile omits the leadership form that closed in September 2026.

Both committees introduced their 2026 teams in January. OneSIT groups these introductions under AY25/26 EXCO. CDM's course label identifies the programme represented by the SMC. IEEE's slides state individual courses. Each person links to their introduction. Use the first image for an individual post. IEEE published a single carousel covering different people, so each person uses their own slide.

## Updating profiles

1. Check the account bio, recent posts and links. Keep the dates and membership years visible. Remove closed forms and outdated links. Do not infer committee roles from event contacts.
2. Update the directory handle and profile together. The profile handle connects the two. Use `src/data/tribe-pages.json` for the route, title and description. This list also supplies the router, static build, sitemap and phone checks.
3. Save the account picture as a small square JPEG. Keep the whole post cover in a 480-pixel-wide WebP with its original proportions. Record the source post URL and image height. For event galleries, save a WebP and a smaller preview ending in `-small.webp` for each photo. Leave out any unavailable social links or committees.
4. Run `npm run check` and the [production browser tests](SETUP.md). Verify logo destinations, the order of members, the course labels and the status of any forms.
