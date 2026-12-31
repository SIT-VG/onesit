# OneSIT design system

## Brief

OneSIT is a mobile campus companion. The owner selected Campus Dock: compact academic context, one selectable countdown, favourite service icons and What’s Happening. Remove the large week number and Today at SIT heading. Use RBS and Campus Map as service labels. Use the selected wordmark without bottom text.

Keep Preact, Vite and TypeScript. Static pages, local assets and system fonts keep loading quick. Only anonymous feedback uses a backend. Keep the rest of the app static and free of login screens, calendar integration and additional animation libraries.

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

- Home surface: #FFFFFF. Other pages: #F7F7F8. Ink: #242327. Secondary text: #69666E. Lines: #E7E5E9. Accent: #C72535. Soft accent: #FBECEF. Wordmark red: #E42236.
- System sans typography. On phones: 24px shortcut heading, 18px section headings, 12px week label, 15px countdown value. Native select text stays 16px to avoid automatic zoom on mobile browsers.
- Phone gutters are 20px, reducing to 16px at 320px. Keep four shortcuts per row, the bottom navigation and safe-area padding. Reserve scroll padding above the tabs for keyboard focus. In short landscape windows the compact sidebar keeps all four tabs visible and scrolls if needed.
- Desktop keeps the navigation rail. Where the content area has at least 740px, shortcuts sit on the left. The date, academic week, countdown and feedback share the right column. The newsletter spans both columns. Posters use three columns on wide screens, two on tablets and one on phones.
- Main controls use 12px corners. Shortcut icons use 16px corners. Avoid framing every service in a separate card on Home.
- Show one countdown for the current period or the next one during study weeks. Count remaining days through the last day of the period. The native selector offers Final assessment, Trimester break and Recess week. Remember a manual choice until the period changes.
- Still at rest. Use 160ms press, lift and directional feedback. Native page transitions remain available and respect reduced motion.
- Low latency takes precedence over the skill's default GSAP, Lenis and WebGL stack. No continuous animation, loader or scroll effect.
- Store service icons locally. Available services keep the same icon colours on Home and in Services. Reserve grey icons for coming-soon services, with readable labels and explicit status text in the directory.

## Composition

Phone:

```text
OneSIT                         settings
Wednesday 18 November  Trimester 1  Week 12
[Final assessment v          In 12 days]
[30 Nov                              ]
[Trimester strip with current week    ]

Your shortcuts                     Edit
IN4SIT       xSiTe      RBS     Campus Map
All services                 11 available

What’s Happening
[Internal] [External] [Announcements]
Internal events
[thumbnail, title and date open event]
...remaining newsletter sections

A Vanguard Student-led Initiative
Not affiliated with SIT.          About OneSIT
Home       Services       Events    More
```

On desktop Home, place the newsletter links beside the What’s Happening heading. Stack them below it on smaller screens. Home and Events share the current newsletter catalogue. Section links jump to each populated newsletter section. Omit empty sections and their links. Services retains its searchable directory. More keeps personal dates and local preferences. About includes the app introduction, the GitHub feature suggestion form, the contribution link and the exact affiliation notice. The owner removed the Vanguard attribution section.

The newsletter section links form one compact control with a pale grey background and white buttons. Include the visible count in each link name. Home previews link directly to the matching entry in Events. On phones the title, date and venue precede the full poster. On desktop a single event uses a two-column layout with details beside the poster.

Full Events entries keep the outlined red buttons for registration and source links. Use a destination-specific label and an external-link icon. Buttons are at least 44px high and open in a new tab. Preserve the original poster action separately on the image.

Transport is a separate page with Bus arrivals and MRT timings tabs. Show the next three available bus estimates per service, with explicit Scheduled or Estimated labels. Preserve missing-data and offline states. Bus data stops refreshing when the page is hidden, when the MRT tab is selected, or after navigation. The owner chose official first/last MRT train times because routine live train predictions are not available from the chosen public sources. Do not invent a countdown from train frequencies.

## Content and assumptions

The 4 December 2026 update adds two internal events, two external events and two announcements. The older art;SITry feedback form, YMUN registration and Kin Teck Tong offer remain. Home and Events retain the newsletter's section order. Known registration deadlines and event end dates remove expired entries using Singapore calendar days. A form without a published deadline is not assigned an invented deadline. Announcements shows the newest three by addition date, removing the oldest from view when another is added.

The first smaller WebP preview loads eagerly and the remaining previews load lazily. Selecting an image opens the original in a new tab. No separate poster links or reviewer comments appear. Raw email and recipient information remain excluded.

Place “Your campus companion.” under the sidebar logo. Hide the tagline in short landscape windows and on phones. Link the two-line Vanguard credit to About above the affiliation notice at the bottom of the sidebar. Show the page footer only on screens up to 720px wide.

The visible week and selected countdown use Singapore calendar days. Personal overrides remain supported. Missing published dates show an explicit pending state. Service destinations handle their own sign-in.

## Restraint

The academic information supports the shortcuts. Do not restore the large week counter, add a second countdown or introduce a marketing heading. Keep familiar phone interactions, useful content and readable controls ahead of decorative effects.

## Anonymous feedback

The Home link opens /feedback. It sits below the countdown on desktop and below the shortcuts on phones. Use the local message icon and an internal arrow. Do not load feedback records on Home.

New feedback is public. Label the button “Post publicly” and remind people to leave out personal details. Posts appear immediately. Students can jump to suggestions on phones. Wider screens place the form and the board side by side.

The private link opens a single board of public suggestions. Show status labels and moderation controls only after the server checks the key. Require confirmation before removing a message. Leave the moderation key out of the address bar and browser storage.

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

MediHub downloads and guidance are in Useful Links. Services lists Campus Facilities and GPA Calculator as coming soon. About OneSIT describes both proposals.

Search results open the matching section. The community column stays in view beside longer guides when the desktop window is tall enough. The illustrated plane moves towards Punggol Coast on focus or press. Keep the Chrome Web Store and IN4SIT links above the timetable guide. Its four numbered steps match the labels in the diagram.

## Find Your Tribe

Show available services first. Keep spaces between words in service names and preserve the spelling of brands such as xSiTe and ReadyTalent.

Every listing opens a OneSIT profile. On featured cards and profiles, a social icon on the logo indicates a direct link to that account. Keep unverified accounts out of the links. Use initials if no logo is available. Show one column of featured cards on phones. List the types in SIT's order and group student management committees by programme cluster.

Keep the club’s purpose and current links together. Show a dated activity where available. Start the AY25/26 EXCO list immediately below its heading. Keep each introduction image at its original proportions. Show each member’s name, role and published course with their individual portrait. Link to the exact slide. Keep people together when the club introduced them in a shared photo.

Vanguard shows its AY26/27 programme beside the room photo. “AY25/26 Vanguard Members” groups the names by pillar under each labelled team photo. Link the team photos to the matching Instagram slides. After the pillars, show the four photos and captions under “Recent Events” without links. Keep the groups in full view and stack the photos in reading order on phones. Vanguard has no committee section.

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
