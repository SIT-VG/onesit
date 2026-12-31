# Find Your Tribe

Reviewed on 16 December 2026. OneSIT has 150 profiles across 163 listings. The directory and photos load from OneSIT. External sites open only when the reader selects a social link, a linked logo or a post.

## Directory

[Find Your Tribe at SIT](https://www.singaporetech.edu.sg/life-at-sit/find-your-tribe) supplies the groups, programme clusters and Instagram destinations in `src/data/club-directory.ts`. The 163 listings include Vanguard under Leadership. Some sports have both a varsity team and a recreational club with the same account. Keep both listings.

## Search by interest

Add a `keywords` list to each profile in `src/data/club-profiles.ts` or, for the three pilot profiles, `src/data/tribes.ts`. Include common abbreviations, alternative names and related interests that students might type. For example, Gamers' Guild includes `gaming` and `esports`. Shared teams use the same keywords in both listings.

Search already checks names, types, programme clusters, Instagram handles and descriptions or Vanguard roles. A two or three letter keyword such as `OT` takes priority over partial matches. Start with `@` to search handles only. Searches run in the browser.

## Featured This Week

SIT Vanguard always appears first. The second card rotates through varsity teams, sports clubs and performing arts groups. The third rotates through all remaining profiles. Shared sports accounts get one turn. Each group completes its own rotation before repeating.

The cards change every Monday at midnight in Singapore. For 14 to 20 December 2026, IEEE SIT Student Branch and Communication and Digital Media SMC join Vanguard. The regular rotation starts on 21 December and needs no weekly deployment.

For recruitment, a performance or a competition result, add a Monday to [featured-weeks.ts](../src/data/featured-weeks.ts). For example, this entry would feature Netball and IEEE for the week of 4 January 2027.

```ts
"2027-01-04": { sportsOrArts: "netball", other: "ieee" },
```

Use the last part of each club's profile URL. Omit either slot to keep its usual rotation. To feature two clubs from the same group, use `pair` in display order as in the 14 December entry. Both move to the back of their group and the other group pauses for that week. Vanguard always keeps the first card.

Keep past entries to preserve the order. Run `npm run check` and deploy the edit before the chosen Monday. The tests check each date and the selected clubs.

## Profile and image sources

The profile pictures, photographs and committee artwork in `public/tribes/` belong to their respective creators. OneSIT's MIT licence applies to the code. The three original pilot profiles are in `src/data/tribes.ts`. The other 147 are in `src/data/club-profiles.ts`. Each profile records the club handle, current links and source posts where available. Short quotations come from club bios or the cited posts. The descriptions in `src/data/tribe-pages.json` summarise the activities and serve as page descriptions.

- [SIT Vanguard](https://www.instagram.com/sit.vanguard/) keeps its [Linktree](https://linktr.ee/sit.vanguard). The supplied AY26/27 programme slides describe its work. The room photo, caption and four event photos were supplied separately. Show Odyssey ’26 first, followed by New Leaders’ Briefing (NLB), SAms Orientation and PDD Opening Festival. Vanguard has no EXCO.
- [IEEE SIT Student Branch](https://www.instagram.com/ieee.sit/) supplies the bio and [2026 introductions](https://www.instagram.com/ieee.sit/p/DTolRyxE4tO/). The industry visit was a [joint post with EPE SMC](https://www.instagram.com/sitepesmc/p/DaRe-kgE8Df/).
- [Communication and Digital Media SMC](https://www.instagram.com/sit_cdm/) supplies the [mission statement](https://www.instagram.com/sit_cdm/p/DTugxM0k_HI/), [Day One reel](https://www.instagram.com/sit_cdm/reel/DdlaoDNTpv3/) and ten individual introductions. The profile omits the leadership form that closed in September 2026.

Both committees introduced their 2026 teams in January. OneSIT groups these introductions under AY25/26 EXCO. CDM's course label identifies the programme represented by the SMC. IEEE's slides state individual courses. Each person links to their introduction. Use the first image that introduces the person. IEEE published a single carousel covering different people, so each person uses their own slide.

## Other profiles

All 150 profiles link to Instagram. [IES](https://www.instagram.com/ies.sit/), [ASME](https://www.instagram.com/sit.asme/) and [Mind Sports](https://www.instagram.com/sit.mindsports/) use their current account pictures. Keep the two engineering accounts separate.

- [@sit.mec.smc](https://www.instagram.com/sit.mec.smc/) identifies its previous programme as Infrastructure and Systems Engineering. Its [February introductions](https://www.instagram.com/sit.mec.smc/p/DUlAqVrkpMw/) name the first ISE committee.
- [@sit.uofg.mec](https://www.instagram.com/sit.uofg.mec/) represents the joint SIT and University of Glasgow degree. The three January 2026 covers spell out MEC 2026 SMC. The slides introduce [four leaders](https://www.instagram.com/sit.uofg.mec/p/DTahPhAE4zq/), [five more officers](https://www.instagram.com/sit.uofg.mec/p/DTaO2YSDAZd/) and [seven year representatives](https://www.instagram.com/sit.uofg.mec/p/DTaOmdVkx_U/). Keep the [LinkedIn page](https://www.linkedin.com/company/sitmecsmc) as a separate link.

134 profiles include AY25/26 EXCO introductions. Some clubs publish only part of their committee. Futsal uses the [second slide](https://www.instagram.com/sitfutsalclub/p/DUR6JLwk4kB/?img_index=2), which shows the group without names. For clubs that use calendar years, use the 2026 team serving during AY25/26. Explicit term labels take precedence. For example, Track and Field names [Kaylene](https://www.instagram.com/sit.tracknfield/p/DNZph90JFZB/) and [Daryl](https://www.instagram.com/sit.tracknfield/p/DNZpkfrpF-8/) as its AY25/26 captains.

The [Cyberh4ts introduction](https://www.instagram.com/sit.cyberh4ts/p/DTRVKz7ErXH/) uses the standard AY25/26 EXCO heading in OneSIT, bringing the total to 135 profiles with EXCO introductions. Three more profiles show captains confirmed by match reports or tournament line-ups. Use `introductionHeading` for these exceptions. The [EXCO review](EXCO-REVIEW.md) records which profiles have no committee information.

The HTM SMC portraits come from the individual slides in the 27 February 2026 posts for [the president and vice-presidents](https://www.instagram.com/sithtmsmc/p/DVPxteNCWT4/?img_index=2), [committee officers](https://www.instagram.com/sithtmsmc/p/DVPycrmCb_H/?img_index=2) and [year representatives](https://www.instagram.com/sithtmsmc/p/DVPyCeeiZW3/?img_index=2). List [Michelle Tan’s two roles](https://www.instagram.com/sithtmsmc/p/Dbpe-rEpVSa/) together under her [Academic Vice-President portrait](https://www.instagram.com/sithtmsmc/p/DVPxteNCWT4/?img_index=4).

Check all slides and neighbouring posts in the series. Match each portrait by the printed name and role. The slide order can differ from the roster. Keep any stated course with the member. Leave out names that appear only as social handles. Distinguish subcommittee members from heads and deputies.

For an introduction carousel, use the original post URL and `posts/<post ID>` as the image base. Set each person's `slide` to the Instagram slide number and save the full image as `<post ID>-<slide>.webp`. Omit `slide` for the cover. Only keep the cover file if someone uses it or it forms part of a nine-post picture. Use `slideHeight` when a slide differs from the recorded height. People with the same slide share one card.

Badminton lists the [club committee](https://www.instagram.com/sitshuttlers/p/DTHuHCHgJLd/) and [varsity captains](https://www.instagram.com/sitshuttlers/p/DTHuICDgIEb/) separately. The club portraits start with Justin on slide 2. The varsity portraits start with Yu Yang on slide 2.

[Arts Festival](https://www.instagram.com/artsfest.sit/), [First Year Experience](https://www.instagram.com/sit.fye/) and [Inter-Cluster Games](https://www.instagram.com/sit_icg/) each published nine covers that form a single picture. Keep the teams in reading order and number their `tile` positions from 1 to 9 across the original grid. A cover without names can still link to the group post in the picture.

## Vanguard pillars

The six posts from 26 December 2026 introduce 27 members under “AY25/26 Vanguard Members”. Keep this group separate from the AY26/27 programme. Use the labelled team photo from slide 2 of each post, save it as `posts/<post ID>-2.webp` and link directly to that slide.

The sources in display order are [Campus Connection](https://www.instagram.com/sit.vanguard/p/Dhabc8Wn_QG/?img_index=2), [Arts](https://www.instagram.com/sit.vanguard/p/DhabR92HzCA/?img_index=2), [Sports](https://www.instagram.com/sit.vanguard/p/DhabCtRH7Xm/?img_index=2), [Leadership Development](https://www.instagram.com/sit.vanguard/p/DhaZlizH9ml/?img_index=2), [Student Organisations](https://www.instagram.com/sit.vanguard/p/DhaYv0on7gd/?img_index=2) and [Wellness](https://www.instagram.com/sit.vanguard/p/DhaYlhqH-AF/?img_index=2). Campus Connection and Wellness identify individual responsibilities.

## Recent achievements

The SITizen Spotlight issues of 28 April, 28 September and 2 November 2026 and their results tables cover 22 competition results across 20 clubs. The September table includes varsity swimming. Track & Field competes in the SUniG road race.

Add a competition name, year and short team result to the club’s `achievements` in `src/data/club-profiles.ts`. Put SUniG first and group results from the same competition. Leave out individual names, the original messages and their attachments. Only credit a club when the source identifies its team or discipline.

## Updating profiles

For Telegram invites, check that the preview names the intended group or channel. Treat generic invitations with no group name as expired. Retry failed requests before drawing a conclusion.

1. Check the account bio, recent posts and links. Keep the dates and membership years visible. Remove closed forms and outdated links. Do not infer committee roles from event contacts.
2. Update the directory handle and profile together. The profile handle connects the two. Use `src/data/tribe-pages.json` for the route, title and description. Match its final path segment to the profile slug. This list also supplies the router, static build, sitemap and phone checks.
3. Save the account picture as a small square JPEG. Keep the whole post cover in a 480-pixel-wide WebP with its original proportions. Store new post covers under `public/tribes/posts/`. Record the source post URL and image height. If a full activity cover is unavailable, keep the dated link without the image. For event galleries, save a WebP and a smaller preview ending in `-small.webp` for each photo. Leave out any unavailable social links or committees.
4. Run `npm run check` and the [production browser tests](SETUP.md). Verify logo destinations, the order of members, the course labels and the status of any forms.
