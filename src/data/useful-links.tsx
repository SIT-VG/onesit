export const voicesOfPunggol = "https://t.me/+Fw49IgN2NhVkODY1";

export const instagramAccounts = [
  { name: "Singapore Institute of Technology", handle: "singaporetech", icon: "campus" },
  { name: "SIT Sports", handle: "sitsports", icon: "sports" },
  { name: "SIT Vanguard", handle: "sit.vanguard", icon: "voice" },
  { name: "Office of SITizen Experience", handle: "sit.ose", icon: "people" },
  { name: "SITizen Ambassadors", handle: "sit.sams", icon: "cap" },
] as const;

function appStores(ios: string, android: string) {
  return [
    { label: "App Store", icon: "apple", url: ios, platform: "iOS" },
    { label: "Google Play", icon: "play", url: android, platform: "Android" },
  ] as const;
}

export const tools = [
  {
    id: "medihub",
    name: "Howden MediHub",
    description: "Find a clinic and show your digital card.",
    links: appStores(
      "https://apps.apple.com/sg/app/howden-medihub/id1448228289",
      "https://play.google.com/store/apps/details?id=com.skubbs.medihub",
    ),
    guide: "Visiting a clinic",
    steps: [
      <>
        Search your SIT email for <strong>“medihub”</strong> or check your matriculation
        package. Sign in to the app with those details.
      </>,
      <>
        Before you go, use the <strong>clinic locator</strong> to find a GP clinic covered by
        your plan.
      </>,
      <>
        Show your <strong>digital membership card</strong> in MediHub at reception each time you
        visit.
      </>,
    ],
    note: (
      <>
        Students report paying <strong>$5</strong> for a GP visit, including covered medicines.
        Check the <strong>Entitlement Table</strong> in MediHub and ask the clinic about any
        extra charges.
      </>
    ),
    help: {
      label: "Howden’s MediHub guide",
      url: "https://www.howdengroup.com/sg-en/cover/howden-medihub-members",
    },
  },
  {
    id: "pulse",
    name: "Brightspace Pulse",
    description: "Check xSiTe announcements and deadlines.",
    links: appStores(
      "https://apps.apple.com/sg/app/brightspace-pulse/id1001688546",
      "https://play.google.com/store/apps/details?id=com.d2l.brightspace.student.android",
    ),
    guide: "Connecting to xSiTe",
    steps: [
      <>
        Open Pulse and search for <strong>Singapore Institute of Technology</strong>. If there
        are no results, enter{" "}
        <span class="links-address">
          https://
          <wbr />
          xsite.singaporetech.edu.sg/
        </span>
      </>,
      <>
        Select <strong>SIT Login</strong> and sign in with your SIT account.
      </>,
      <>
        Open <strong>Courses</strong> for your modules. Allow notifications on your phone for
        course updates.
      </>,
    ],
    help: {
      label: "Brightspace sign-in help",
      url: "https://community.d2l.com/brightspace/kb/articles/1663-log-in-and-out-of-brightspace-pulse",
    },
  },
  {
    id: "timetable",
    name: "SIT Timetable Grabber",
    description: "Export your IN4SIT timetable with a Google Chrome extension.",
    links: [
      {
        label: "Chrome Web Store",
        icon: "chrome",
        url: "https://chromewebstore.google.com/detail/sit-timetable-grabber/cnffedmfildfgejcckjcmhabbdkpcibh",
      },
      { label: "Open IN4SIT", icon: "in4sit", url: "https://in4sit.singaporetech.edu.sg/" },
    ],
    guide: "Exporting your timetable",
    setup: (
      <>
        On your computer, open the Chrome Web Store in <strong>Google Chrome</strong>. Select{" "}
        <strong>Add to Chrome</strong>, review the permissions and select{" "}
        <strong>Add extension</strong>. Open <strong>IN4SIT</strong> in Chrome and sign in.
      </>
    ),
    steps: [
      <>
        On the <strong>Student Homepage</strong>, select <strong>Course Management</strong>.
      </>,
      <>
        Select <strong>My Weekly Schedule</strong> in the left menu.
      </>,
      <>
        Under <strong>Select Display Option</strong>, make sure <strong>List View</strong> is
        selected.
      </>,
      <>
        Click <strong>EXTRACT MODULE TIMETABLE</strong> at the bottom right to download your{" "}
        <strong>.ics</strong> file.
      </>,
    ],
    illustration: "/links/in4sit-guide.svg",
    note: (
      <>
        Import the <strong>.ics</strong> file into your calendar app. Check IN4SIT for later
        changes, as the imported timetable does not update automatically.
      </>
    ),
  },
] as const;
