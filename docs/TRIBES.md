# Find Your Tribe

Reviewed on 15 December 2026. OneSIT has 150 profiles across 163 listings. The directory and photos load from OneSIT. External sites open only when the reader selects a social link, a linked logo or a post.

## Directory

[Find Your Tribe at SIT](https://www.singaporetech.edu.sg/life-at-sit/find-your-tribe) supplies the groups, programme clusters and Instagram destinations in `src/data/club-directory.ts`. The 163 listings include Vanguard under Leadership. Some sports have both a varsity team and a recreational club with the same account. Keep both listings.

## Profile and image sources

The profile pictures, photographs and committee artwork in `public/tribes/` belong to their respective creators. OneSIT's MIT licence applies to the code. The three featured profiles are in `src/data/tribes.ts`. The other 147 are in `src/data/club-profiles.ts`. Each profile records the club handle, current links and source posts where available. Short quotations come from club bios or the cited posts. The descriptions in `src/data/tribe-pages.json` summarise the activities and serve as page descriptions.

- [SIT Vanguard](https://www.instagram.com/sit.vanguard/) keeps its [Linktree](https://linktr.ee/sit.vanguard). The supplied AY26/27 programme slides describe its work. The room photo, caption and four event photos were supplied separately. Show Odyssey ’26 first, followed by New Leaders’ Briefing (NLB), SAms Orientation and PDD Opening Festival. Vanguard has no EXCO.
- [IEEE SIT Student Branch](https://www.instagram.com/ieee.sit/) supplies the bio and [2026 introductions](https://www.instagram.com/ieee.sit/p/DTolRyxE4tO/). Link directly to Telegram because the branch's Linktree still lists the AY25/26 membership form. The industry visit was a [joint post with EPE SMC](https://www.instagram.com/sitepesmc/p/DaRe-kgE8Df/).
- [Communication and Digital Media SMC](https://www.instagram.com/sit_cdm/) supplies the [mission statement](https://www.instagram.com/sit_cdm/p/DTugxM0k_HI/), [Day One reel](https://www.instagram.com/sit_cdm/reel/DdlaoDNTpv3/) and ten individual introductions. The profile omits the leadership form that closed in September 2026.

Both committees introduced their 2026 teams in January. OneSIT groups these introductions under AY25/26 EXCO. CDM's course label identifies the programme represented by the SMC. IEEE's slides state individual courses. Each person links to their introduction. Use the first image for an individual post. IEEE published a single carousel covering different people, so each person uses their own slide.

## Other profiles

The directory uses public account pictures and covers from the clubs’ posts. The Institution of Engineers Singapore, ASME and Mind Sports use logos from SIT’s directory. Mechanical Engineering uses its [committee page](https://www.linkedin.com/company/sitmecsmc) and [Hyundai visit](https://www.linkedin.com/posts/sitmecsmc_sit-mechanicalengineering-hmgics-activity-7477155498790703104-4m2t). Infrastructure System Engineering uses initials. These five profiles omit unverified Instagram destinations.

56 profiles include AY25/26 committee introductions. Some clubs publish only part of their committee. Futsal uses the [second slide](https://www.instagram.com/sitfutsalclub/p/DUR6JLwk4kB/?img_index=2), which shows the group without names. For teams that use calendar years, use the 2026 teams introduced during AY25/26. Explicit term labels take precedence. For example, Track and Field names [Kaylene](https://www.instagram.com/sit.tracknfield/p/DNZph90JFZB/) and [Daryl](https://www.instagram.com/sit.tracknfield/p/DNZpkfrpF-8/) as its AY25/26 captains.

Check all slides and neighbouring posts in the series. Keep each person's name, role and any stated course under the original post cover. Leave out names that appear only as social handles. Distinguish subcommittee members from heads and deputies. The SITizen Yearbook posts use Instagram's square cover previews and link to the full introductions.

[Arts Festival](https://www.instagram.com/artsfest.sit/), [First Year Experience](https://www.instagram.com/sit.fye/) and [Inter-Cluster Games](https://www.instagram.com/sit_icg/) each published nine covers that form a single picture. Keep the teams in reading order and number their `tile` positions from 1 to 9 across the original grid. A cover without names can still link to the group post in the picture.

## Updating profiles

1. Check the account bio, recent posts and links. Keep the dates and membership years visible. Remove closed forms and outdated links. Do not infer committee roles from event contacts.
2. Update the directory handle and profile together. The profile handle connects the two. Use `src/data/tribe-pages.json` for the route, title and description. Match its final path segment to the profile slug. This list also supplies the router, static build, sitemap and phone checks.
3. Save the account picture as a small square JPEG. Keep the whole post cover in a 480-pixel-wide WebP with its original proportions. Store new post covers under `public/tribes/posts/`. Record the source post URL and image height. If a full activity cover is unavailable, keep the dated link without the image. For event galleries, save a WebP and a smaller preview ending in `-small.webp` for each photo. Leave out any unavailable social links or committees.
4. Run `npm run check` and the [production browser tests](SETUP.md). Verify logo destinations, the order of members, the course labels and the status of any forms.
