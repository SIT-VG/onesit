import tribePages from "./tribe-pages.json";

export const tribeRoutes = Object.keys(tribePages);
export const site = {
  name: "OneSIT",
  url: (import.meta.env.VITE_SITE_URL || "https://onesit.app").replace(/\/$/, ""),
  repository: "https://github.com/SIT-VG/onesit",
  feedback: "/feedback",
  description:
    "Campus services, academic dates and student events in one place. An open-source companion for SIT students.",
  affiliation: "Not affiliated with SIT.",
};
export const pageMeta: Record<string, { title: string; description: string }> =
  {
    "/": { title: "Your campus companion", description: site.description },
    "/feedback": {
      title: "Anonymous Feedback",
      description: "Share a public suggestion anonymously and explore other students’ ideas.",
    },
    "/services": {
      title: "Services",
      description:
        "Find SIT services, pin your favourites and see what is coming to OneSIT.",
    },
    "/events": {
      title: "What’s Happening",
      description:
        "Find events, registration links, campus announcements and student achievements in SITizen Spotlight.",
    },
    "/academic-calendar": {
      title: "Academic Calendar",
      description: "Compare SIT and joint degree programme dates for AY2025/26, AY2026/27 and AY2027/28. Find study weeks, recess, assessments, breaks and SIT traditions.",
    },
    "/transport": {
      title: "Punggol Transport",
      description: "Bus arrival estimates at Punggol Coast Interchange and official first and last MRT train times towards HarbourFront.",
    },
    "/useful-links": {
      title: "Useful Links",
      description:
        "Find SIT Instagram accounts, the Voices of SIT Punggol Telegram group, app downloads and guides for MediHub, Brightspace Pulse and SIT Timetable Grabber.",
    },
    "/support": {
      title: "Support & Financial Aid",
      description:
        "Contact SIT counselling, explore mindline SIT, request accessibility support, apply for financial aid and find campus office contacts.",
    },
    ...tribePages,
    "/more": {
      title: "Your OneSIT",
      description:
        "Personalise academic dates, manage local preferences and learn about OneSIT.",
    },
    "/about": {
      title: "About OneSIT",
      description:
        "Learn about OneSIT, suggest a feature or contribute to the app on GitHub. Not affiliated with SIT.",
    },
    "/tools/newsletter": {
      title: "Newsletter review",
      description:
        "Review and export event summaries on your device. This tool cannot publish events to OneSIT.",
    },
    "/404": {
      title: "Page not found",
      description:
        "Find your way back to OneSIT campus services, dates and events.",
    },
  };
