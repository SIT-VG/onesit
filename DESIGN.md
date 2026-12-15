# OneSIT design system

## Brief

OneSIT is a mobile campus companion. The owner selected Campus Dock: compact academic context, one selectable countdown, favourite service icons and What’s Happening. Remove the large week number and Today at SIT heading. Use RBS and Campus Map as service labels. Use the selected wordmark without bottom text.

Keep Preact, Vite and TypeScript. Static pages, local assets and system fonts keep loading quick. No login, calendar integration, server or additional animation library.

## Concepts considered

| Concept | Anchor | Composition and interaction | Originality / fit / feasibility / portability |
| --- | --- | --- | --- |
| Campus Dock | OneSIT brings separate school services together | A familiar row of favourite app icons, compact dates and one countdown | 3 / 5 / 5 / 3 |
| Campus Wayfinder | Navigating Punggol and separate online services | Search and aligned destination rows with a red location marker | 4 / 4 / 5 / 2 |
| Campus Bulletin | What’s Happening newsletter and student-led origin | One real event headline leads a short campus bulletin | 4 / 4 / 5 / 2 |

The owner chose Campus Dock for quick daily service access.

## Concept card

Idea: Bring the school's separate tools into one compact app dock.
Metaphor: A phone's favourite-app area.
Signature: Favourite icons sit in a stable dock and lift slightly on interaction.
Emotion: Ready to use.
Motion verb: Slot into place.
Screenshot: Small week label, one countdown, four service icons and dated events.

## System

- Home surface: #FFFFFF. Other pages: #F7F7F8. Ink: #242327. Secondary text: #69666E. Lines: #E7E5E9. Accent: #C72535. Soft accent: #FBECEF. Wordmark red: #F0323C.
- System sans typography. On phones: 24px shortcut heading, 18px section headings, 12px week label, 15px countdown value. Native select text stays 16px to avoid automatic zoom on mobile browsers.
- Phone gutters: 20px, reducing to 16px at 320px. Four shortcuts per row, wrapping when more are saved. Keep the bottom navigation and safe-area padding.
- Desktop: existing navigation rail. Academic context and shortcuts sit above the newsletter catalogue. Posters use three columns on wide screens, two on tablets and one on phones.
- Main controls use 12px corners. Shortcut icons use 16px corners. Avoid framing every service in a separate card on Home.
- Only one countdown is visible. The native selector offers Final assessment, Trimester break and Recess week. Persist the choice with favourites and personal dates; older saved preferences remain valid.
- Still at rest. Use 160ms press, lift and directional feedback. Native page transitions remain available and respect reduced motion.
- Low latency takes precedence over the skill's default GSAP, Lenis and WebGL stack. No continuous animation, loader or scroll effect.
- Store service icons locally. Available services keep the same icon colours on Home and in Services. Reserve grey icons for coming-soon services, with readable labels and explicit status text in the directory.

## Composition

Phone:

```text
OneSIT                         settings
Wednesday, 18 November          Week 12
[Final assessment v          In 12 days]
[30 Nov                              ]

Your shortcuts                     Edit
IN4SIT       xSiTe      RBS     Campus Map
All services                 11 available

What’s Happening
[Internal] [External] [Announcements]
Internal events
[poster opens original]
title, organiser, summary, date and venue
...remaining newsletter sections
More services coming soon        icons

Not affiliated with SIT.    About OneSIT
Home       Services       Events    More
```

Desktop keeps the same reading order. Home and Events share the current newsletter catalogue. Section links jump to each populated newsletter section; omit empty sections and their links. Services retains its searchable directory. More keeps personal dates and local preferences. About keeps the app introduction, contribution link and exact affiliation notice. The owner removed the Vanguard attribution section.

The newsletter section links form one compact control, with a pale grey background and white buttons. Use four columns on wide screens and two on phones, with at least 46px touch height. Entry counts appear beside the labels when space permits. Hover and keyboard focus use the red accent. Keep the links free of underlines and avoid adding a second divider below the section title.

Each catalogue item ends with an outlined red action button for its registration or other source link, recovered from the newsletter or poster QR code. Use a destination-specific label and an external-link icon. Buttons are at least 44px high and open in a new tab. Preserve the original poster action separately on the image.

Transport is a separate page with Bus arrivals and MRT timings tabs. Show the next three available bus estimates per service, with explicit Scheduled or Estimated labels. Preserve missing-data and offline states. Bus data stops refreshing when the page is hidden, when the MRT tab is selected, or after navigation. The owner chose official first/last MRT train times because routine live train predictions are not available from the chosen public sources. Do not invent a countdown from train frequencies.

## Content and assumptions

The 4 December 2026 update adds two internal events, two external events and two announcements. The older art;SITry feedback form, YMUN registration and Kin Teck Tong offer remain. Home and Events retain the newsletter's section order. Known registration deadlines and event end dates remove expired entries using Singapore calendar days. A form without a published deadline is not assigned an invented deadline. Announcements shows the newest three by addition date, removing the oldest from view when another is added.

The first smaller WebP preview loads eagerly and the remaining previews load lazily. Selecting an image opens the original in a new tab. No separate poster links or reviewer comments appear. Raw email and recipient information remain excluded. The sidebar location label is exactly “SIT Punggol”.

The visible week and selected countdown use Singapore calendar days. Personal overrides remain supported. Missing published dates show an explicit pending state. Service destinations handle their own sign-in.

## Restraint

The academic information supports the shortcuts. Do not restore the large week counter, add a second countdown or introduce a marketing heading. Keep familiar phone interactions, useful content and readable controls ahead of decorative effects.

## Anonymous feedback

The owner chose Home, directly below the shortcuts, for a small link to the supplied Slido event. Keep Preact, Vite, system fonts and existing CSS; this addition needs no runtime dependency or embedded form.

Three component directions were considered:

| Direction | Anchor and treatment | Signature, emotion and frame | Originality / fit / feasibility / portability |
| --- | --- | --- | --- |
| Dock note | The chosen Campus Dock gains one compact feedback row after All services. | The external-link icon moves towards its destination on hover. Calm and available; a small favicon and two lines below the dock. | 3 / 5 / 5 / 3 |
| Campus dropbox | Campus suggestion boxes inform a wide ruled feedback strip. | A line opens on focus. Inviting; a larger slot between shortcuts and events. | 4 / 3 / 4 / 3 |
| Utility chip | The app's existing utility controls gain a single icon and label. | Press feedback matches settings. Immediate; a small isolated chip below the dock. | 2 / 4 / 5 / 4 |

Choose Dock note: it fits the requested placement and gives the anonymous purpose enough space without adding a new section heading.

Idea: Make feedback as easy to reach as a campus shortcut.
Metaphor: A note attached to the existing app dock.
Signature: A small external-link icon moves up and right, using the current 160ms easing.
Emotion: Easy to approach.
Motion verb: Slot into place.
Screenshot: Shortcuts, All services, then a single feedback row before What's Happening.

Use the existing white, charcoal, grey and red palette. Keep Slido's official green favicon at 24px as the destination identifier. The row uses a 12px radius, 12px inner gap, a 15px label and 12px supporting text. The whole row is a touch target at least 72px high. Keep it still at rest and remove motion under reduced-motion preferences.

```text
[favourite shortcuts]
All services                         8 available
[Slido] Anonymous feedback                    ↗
        Any topic, via Slido.
What's Happening
```

The genericness check removed a separate feedback heading and decorative icon container. This remains a small utility within the selected Campus Dock. It opens Slido in a new tab without loading Slido code, sending a referrer or submitting responses from OneSIT. The event's composer showed an optional name field when checked on 19 November 2026; its host controls future settings.

The first review prompted naming Slido in the visible supporting text. The title already states that feedback is anonymous; the second line identifies the destination without claiming a specific recipient that the event does not name.

## Useful Links

Students need to reach a campus group, install an app or check a short set of steps on a phone. Keep the existing service shortcut, Preact, Vite, system fonts and static HTML. Load the new page and its CSS separately. Keep sign-in, calendar files and group membership on the destination service.

| Direction | Campus detail and interaction | Feeling and frame | Originality / fit / feasibility / portability |
| --- | --- | --- | --- |
| Punggol noticeboard | A paper plane passes Punggol Coast station above the Telegram invitation. A guide opens beside its downloads. | Familiar. The station, student groups and open clinic guide fit on one desktop screen. | 4 / 5 / 5 / 1 |
| Matriculation checklist | Follow the steps from the first SIT email to the first clinic visit. Tick off each step. | Reassuring. A partly completed checklist beside the medical card. | 3 / 3 / 4 / 3 |
| Handle index | Sort SIT accounts and tools alphabetically and jump between initials. | Orderly. A large @ sign beside the selected group. | 2 / 3 / 5 / 5 |

The noticeboard keeps direct links visible on repeat visits. The Punggol Coast station code and the paper plane connect the illustration to this particular Telegram group.

- **Idea**. Keep campus contacts beside the tools students need between classes.
- **Metaphor**. A community noticeboard at Punggol Coast.
- **Signature**. Tap a guide to reveal a numbered sequence below the tool. Keep downloads visible without opening a guide.
- **Emotion**. A familiar place with a short route to each task.
- **Motion**. Use the Campus Dock's 160ms easing to slide steps into place and lift outgoing arrows. Keep the page still while students read. Respect reduced motion.
- **Screenshot**. The Telegram illustration and Instagram list next to the MediHub steps.

Use the existing surface, ink, muted, line, red and soft red colours. Keep the system heading scale, 16px instructions, 13px handles, 12px corners and 44px minimum targets. Align two unequal columns on wide screens. On phones use one column with the existing 16px or 20px gutters and a direct jump to the tools.

```text
Useful Links                         [Apps & tools v on phones]
Community                  Apps & tools
[Punggol Coast drawing]    [card] Howden MediHub      Guide v
Voices of SIT Punggol ↗           numbered instructions
Instagram                         App Store | Google Play
[icon] name          ↗     [book] Brightspace Pulse    Guide v
       @handle             [date] SIT Timetable Grabber
```

The standalone MediHub service stays grey until direct access is available. Useful Links provides downloads and guidance only.

Search results open the matching section. The community column stays in view beside longer guides when the desktop window is tall enough. The illustrated plane moves towards Punggol Coast on focus or press. Keep the Chrome Web Store and IN4SIT links above the timetable guide. Its four numbered steps match the labels in the diagram.

## Find Your Tribe

Show available services first. Keep spaces between words in service names and preserve the spelling of brands such as xSiTe and ReadyTalent.

Students can open a club profile from the card or go straight to Instagram through the club logo. Keep the Instagram mark on the logo so the two destinations are clear. Show one column of cards on phones. List the types in SIT's order and group student management committees by programme cluster.

Keep the club’s purpose and current links together. IEEE and CDM show a dated activity above their committee. Show whole introduction images at their original proportions, with the name, role and programme in readable text below.

Vanguard shows its AY26/27 programme beside the room photo, followed by four event photos in reading order. Keep the groups in full view, stack the photos on phones and open larger copies on request. Vanguard has no committee section.

## Support & Financial Aid

Keep the counselling line, appointment address, accessibility contacts, financial aid team and Estates number visible without opening a guide. Phone numbers and email addresses open the device's own apps. Shortcuts at the top of the phone layout jump to the four topics. Use native disclosure controls for the longer application steps and additional offices.

## Academic Calendar

### Brief

SIT and joint degree students need to compare trimesters, check their current week and find a break quickly. Keep OneSIT’s Preact, Vite, native scrolling and CSS so the calendar can use the same dates as Home and load its own interface on demand. Show all three published years. The public calendar always displays SIT dates. Personal countdown settings still apply on Home. Treat campus traditions as recurring month suggestions. CF means Club Fair.

### Concepts

| Approach and anchor | Interaction and feeling | Screenshot | Originality / fit / feasibility / portability |
| --- | --- | --- | --- |
| The 52-week ruler uses SIT’s 18, 17 and 17-week terms as three joined scales. | Select a section and the coloured weeks line up with its dates. Clear orientation. | The current week marked on the ruler above three aligned columns. | 5 / 5 / 5 / 1 |
| Campus walk follows the first-year route from Helix to Convocation. | Step from landmark to landmark on a map. Familiarity. | A Punggol campus drawing with the upcoming traditions. | 4 / 3 / 3 / 2 |
| The exam desk borrows the layout of assessment slips. | Flip a paper month to compare exam windows. Focus. | The three final assessments side by side. | 3 / 3 / 4 / 4 |

The ruler wins because the relative lengths stay visible even when a phone can only show one column.

### Concept card

- The idea is to read the academic year as 52 consecutive weeks.
- A ruler groups the weeks by trimester, with a single mark for the current week.
- Select a trimester to move the emphasis to that column and change the three date shortcuts together. The interaction uses the index list and short page transition recipes.
- Students should feel oriented as soon as they see the current week.
- The motion slides into position and settles. At rest dates stay still for reading.
- The shareable view pairs the three terms and colour-coded recess with the quieter illustrated list of SIT traditions.

### System

Use paper #fff on #f7f7f8, text #242327, rules #e7e5e9, emphasis #c72535 and recess #24766d. Use a muted violet for breaks and neutral study weeks. Every colour has a text label. Keep the installed system sans family. Use tabular numerals, a 26 to 36px title with tight tracking and 1.16 leading, 16px body at 1.5 and 12 to 14px calendar labels. Follow the 12px corner rule. Set the date table across eight of twelve columns, leaving four for key dates and traditions. Use one column and a single trimester of dates on phones. Keep 16 to 20px phone gutters and 44px controls. The existing 160ms ease drives focus, press and selection feedback. Native reduced motion keeps every date visible.

```text
All services
Academic Calendar                        [AY] [This week]
T1  ||||||||||||||||||  T2 |||||||||||||||||  T3 |||||||||||||||||
Week   Schedule   T1   T2   T3           Key dates
 1       Study    ...  ...  ...          [Recess] [Assessment] [Break]
 7       Recess   ...  ...  ...          Punggol illustration
14       Final    ...  ...  ...          SIT traditions by month
15       Break    ...  ...  ...
Holiday key and source
```

The genericness check replaced a conventional month picker with the week ruler. It keeps week 7, week 14 and the different break lengths visible on every screen. Traditions have their own monthly list so they never look like dated appointments.

The final interaction connects the list to the ruler and table. Selecting a month highlights the weeks it overlaps in the relevant trimester. A solid blue edge marks that month. A dashed outline shows keyboard focus and a solid red outline marks this week. The sticky heading carries the holiday key as the table scrolls. On smaller screens the date shortcuts use short labels and downward arrows. The selection stays still after a change, and the calendar has no ambient animation.
