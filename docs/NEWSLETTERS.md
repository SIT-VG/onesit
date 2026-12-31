# Maintaining What’s Happening

## Review locally

Open `/tools/newsletter` on the local app or deployed website. Choose an Outlook `.msg` file, no larger than 50 MiB. The parser runs on your device. The tool does not upload the file, fetch remote images or execute email HTML.

The source panel contains extracted text, web links and embedded image previews. Images larger than 10 MiB and non-image attachments are omitted. There is no OCR. Read the poster when a date or venue is only present in an image.

The event form exports dated summaries in `events.json` format. Its initial entries are two previously reviewed examples. Load your working file before editing. This export does not replace the public catalogue or include its section groups and posters.

## Venue links

Keep the display name in `where`. For a physical venue add a `venueMap` object, even when a campus club organises an event off site.

* For [SIT Campus Wayfinder](https://www.singaporetech.edu.sg/campus-wayfinder), use `wayfinderId` with the map's point of interest identifier. The link opens the visitor map embedded on SIT's page. Check the selected room and floor in a fresh tab. [Ho Bee Auditorium](https://pcmap-sit-visitor.netlify.app/?pcs_sc=poi&pcs_poi=e867d652-6af4-4ff7-bbd4-7b08249e82d1) should open at E3-02-01.
* For other venues, use `googleQuery` with a specific place name and address or city. Check the [Google Maps search](https://developers.google.com/maps/documentation/urls/get-started#search-action) result against the venue. For a multi-branch offer, search for the business across Singapore.
* Omit `venueMap` for online events and unknown locations. The icons in `public/links` come from the [visitor map](https://pcmap-sit-visitor.netlify.app/favicon.ico) and [Google Maps](https://www.google.com/images/branding/product/ico/web_maps_icon_32dp.ico).
* For several locations, use `venueGroups` with a `label` and a list of `places`. Give each place its own `where` and, when verified, `venueMap`.

## Publish the catalogue

Home and Events use `src/data/catalogue.json`. Entries appear from their `addedOn` date in Singapore. Use the Recruitment section for student team applications. Empty sections disappear automatically.

When an organiser explicitly allows walk-ins after advance registration closes, set `walkIn` to `true`, put `closesOn` on the sign-up action and set `endDate` on the event. A top-level `registrationCloses` hides the entire entry.

Use the `spotlight` section for achievements. Put the most recent result first. Enter the date of the achievement in `when` and leave `actions` empty when there is no public link. Past results have no registration deadline or event expiry. Use `photoAlt` to describe each photograph, with a small WebP preview and a full-size version that opens on request.

For individual awards, name the recipient in the headline. For teams, set `roster.label` to a plural noun such as “athletes”. Each entry in `roster.groups` has a `title` for the sport or role and a `names` list. Check spelling against the newsletter and list each person once so the displayed count is accurate. Omit contact details and email recipient lists.

1. Review each title, organiser, summary, date, venue and poster against the newsletter. Check linked registration pages for deadlines and explicit closure notices without submitting forms. Preserve incomplete dates rather than inventing a year or time. Remove passed events and closed registrations. A future event date does not mean registration is still open.
2. Edit the appropriate section in `src/data/catalogue.json`. Keep entry IDs unique. Record `addedOn` as the date added to OneSIT. Leave absent display dates or venues empty. Retain registration links in `actions` as `{ "label": "Registration form", "url": "https://…" }`. Extract links from the email and decode any QR codes from the original posters. Match each link to its item and check redirects. Use survey, report or organiser labels for destinations that are not registration forms. An offer without a source link may use an empty actions array; its poster still opens. Do not invent registration links or include review notes, email metadata or recipient information.
3. Store selected original posters and smaller WebP previews under `public/newsletters/`. Set `poster` to the original and `preview` to the smaller image. Supply the preview's pixel `width` and `height`. A poster click opens the original; there is no separate poster link or review commentary.
4. Use optional `registrationCloses` and `endDate` fields in `YYYY-MM-DD` format. Dates are inclusive in Singapore time. If a source explicitly says “before 30 November”, use 29 November as the final available date. An individual action can use `closesOn`, allowing a merchandise order to expire without removing a feedback form. Do not assign a closing date to a form when no deadline is stated.
5. Announcements retains the newest three entries by `addedOn`. Put newer additions first when dates are tied. Adding a fourth hides the oldest, and expired offers are filtered before applying the limit. Empty sections and their navigation links are omitted.
6. Run `npm run check` and the production browser checks. Confirm counts, deadline boundaries, images and poster links work on a phone, then review and commit the changes. Remove unused public poster files from the current deployment. Vercel rebuilds from `main`.

The site is public. Publish only material selected for public inclusion. Keep raw `.msg` files, extracted email bodies, recipient information and local review files out of commits. Posters and other third-party material retain their owners' rights and are not covered by OneSIT's MIT licence.

The static HTML reflects the build date. The browser refreshes date filtering every 30 seconds and on return to the tab. Undated forms and capacity-based closures require manual review.

## Current source checks

### 31 December 2026

* The two trading posters have different QR codes. One opens the [SIT trading challenge](https://arena.symda.io/landing/37), the other the introductory session form. The organiser confirms the minimum age of 18, the 22 January close at 5pm and the 31 January deadline for the POEMS account used to claim vouchers.
* The introductory session, Welcome Tea and First Year Experience forms redirect to Microsoft sign-in. Their response status could not be verified. The newsletter gives 4 January for recruitment applications and 8 January for festival sign-up. It also confirms free walk-in admission on 15 January.
* Campus Wayfinder confirms Lectorial 7 at E2-01-02 and The Forum on W1 Level 1. The appliance poster lists microwaves at E4 Foodgle and W3 Wholesome, and fridges on E2 Level 2 and W3 Level 2M. Only the two food courts have verified map links.
* The AmiBOX details match the 29 December announcement. Keep its original publication date and a single listing.

### 4 December 2026

Checked on 4 December 2026. Nine items have ten action links. Three QR codes were decoded from the December posters. QR decoding is a maintenance step and adds no browser dependency. The email contains 22 embedded images, including the six published posters, but no PDF attachment. Sign-in requirements are labelled on the relevant buttons.

| Item | Date or availability evidence |
| --- | --- |
| Cajon in Society | The email and poster give 28 December 2026 at Harvest Care Centre, with practice on 21 and 22 December, 12pm to 2pm. The QR matches the email's Microsoft Forms link. The form requires school sign-in, so its availability and any further deadline could not be checked. No closing date is invented; the event date is the fallback. |
| Anthaathi | The newsletter and poster give 9 January 2027, 7pm to 9pm, with doors at 6.30pm. [BookMyShow](https://bookmyshow.sg/en/events/ICCA2027) lists 6.30pm, standard tickets at $15 and a $1 booking fee. Its early-bird offer runs until 12 December, whereas the email says 5 December. The entry states the newsletter's performance and door times and links to current ticket offers without repeating the conflicting offer deadline. |
| Youth Impact Hack | The QR matches [Luma](https://luma.com/07xifq25), which accepts registrations and states an interest deadline of 6 December 2026. Project submissions close on 9 December at 12pm; finalist presentations take place on 12 December. The registration cutoff is 6 December. |
| AI Career Unlocked | [Luma](https://luma.com/0rzcuc75) accepts requests to join and confirms registration closes on 10 December at 11.59pm. Places require organiser approval. The newsletter and poster give 11 December 2026, 5pm to 8pm. |
| Millennium Trust 2027 | The poster QR opens the [application form](https://forms.cloud.microsoft/r/3pfp5Py19y?origin=QRCode), which confirms applications run from 3 December 2026 to 22 January 2027. The form is open. Grant eligibility is summarised from the poster, with full requirements linked. |
| SPF December newsletter | The embedded poster and email link are retained. The full PDF is on the SIT student intranet and requires school sign-in; its protected contents were not retrieved. No expiry is stated. |
| art;SITry | The [feedback form](https://sit.au1.qualtrics.com/jfe/form/SV_bDdTvNbcVLpalYG) still displays its questions without a closure notice. No closing date is stated. The expired merchandise action and related summary were removed. The original poster remains unchanged. |
| YMUN Singapore IV | [The organiser](https://ymuns.org/register) lists regular registration closing on 31 January 2027, after the early deadline of 15 November 2026. The conference runs from 12 to 14 March 2027. Its FAQ lists secondary school and junior college delegate eligibility, which is included in the summary. |
| Kin Teck Tong | Its poster QR resolves to the [organiser's Linktree](https://linktr.ee/kintecktong), with service, branch and appointment links. No expiry is stated. |

The expired beach clean-up and Grandparents' Day entries were removed. Announcements with equal addition dates retain their existing order, which keeps Kin Teck Tong ahead of Sushi-GO.
