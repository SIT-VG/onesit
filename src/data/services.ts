export type Service = {
  id: string;
  name: string;
  description: string;
  sections?: Record<string, string>;
  planned?: string[];
  category: "Study" | "Campus" | "Life" | "Career";
  status: "available" | "soon";
  url?: string;
  icon: string;
  iconLabel?: string;
};

export const facilityPlans = [
  "Match lectorial numbers to the right block, floor and room.",
  "Find shower facilities, studios, sports venues and printing points.",
  "Locate the IT Helpdesk, the OSE office and the Alumni Base Station.",
  "Browse study spaces by block for quiet study or group work.",
  "View room availability by date and time.",
];

export const gpaPlan =
  "Estimate your trimester and cumulative grade point average from module grades and credits.";

export const rbsUrl = "https://rbs.singaporetech.edu.sg/";

export const services: Service[] = [
  {
    id: "in4sit",
    name: "IN4SIT",
    description: "Student records & admin",
    category: "Study",
    status: "available",
    url: "https://in4sit.singaporetech.edu.sg/",
    icon: "in4sit",
  },
  {
    id: "xsite",
    name: "xSiTe",
    description: "Learning & course materials",
    category: "Study",
    status: "available",
    url: "https://xsite.singaporetech.edu.sg/",
    icon: "xsite",
  },
  {
    id: "rbs",
    name: "RBS",
    description: "Check room availability & book a space",
    category: "Campus",
    status: "available",
    url: rbsUrl,
    icon: "rooms",
  },
  {
    id: "map",
    name: "Campus Map",
    description: "Find your way around",
    category: "Campus",
    status: "available",
    url: "https://www.singaporetech.edu.sg/campus-wayfinder",
    icon: "map",
  },
  {
    id: "intranet",
    name: "Student Intranet",
    description: "Notices & student resources",
    category: "Study",
    status: "available",
    url: "https://sitsingaporetechedu.sharepoint.com/sites/Students",
    icon: "intranet",
  },
  {
    id: "calendar",
    name: "Academic Calendar",
    description: "Trimester dates, breaks & SIT traditions",
    category: "Study",
    status: "available",
    url: "/academic-calendar",
    icon: "calendar",
  },
  {
    id: "readytalent",
    name: "ReadyTalent",
    description: "Internships & career opportunities",
    category: "Career",
    status: "available",
    url: "https://readytalent2.singaporetech.edu.sg/",
    icon: "career",
  },
  {
    id: "transport",
    name: "Punggol Transport",
    description: "Bus arrivals & MRT operating hours",
    category: "Campus",
    status: "available",
    url: "/transport",
    icon: "transport",
  },
  {
    id: "community",
    name: "Useful Links",
    description: "Student apps, guides & community groups",
    sections: {
      instagram: "Instagram SingaporeTech SIT Sports sitsports SIT Vanguard sit.vanguard sitvanguard Office of SITizen Experience sit.ose SITizen Ambassadors sit.sams",
      "community-title": "Voices of Punggol Voices of SIT Punggol Telegram",
      medihub: "Howden MediHub",
      pulse: "Brightspace Pulse xSiTe",
      timetable: "SIT Timetable Grabber Google Chrome extension Chrome Web Store IN4SIT Course Management My Weekly Schedule List View .ics",
    },
    category: "Life",
    status: "available",
    url: "/useful-links",
    icon: "community",
  },
  {
    id: "tribes",
    name: "Find Your Tribe",
    description: "Student clubs, CCAs & committees",
    category: "Life",
    status: "available",
    url: "/find-your-tribe",
    icon: "tribes",
  },
  {
    id: "support",
    name: "Support & Financial Aid",
    description: "Student wellbeing & campus contacts",
    sections: {
      counselling: "Counselling counsellor mental health mindline SIT student wellness helpline appointment peer support 6592 2030",
      accessibility: "Accessibility support disability disabilities special needs assistive technology exam arrangements Registrar 6592 2091",
      "financial-aid": "Financial aid bursaries bursary scholarships tuition fees loans grants laptop support emergency funds FAS 6592 1136",
      enquiries: "General enquiries Estates facilities IT Helpdesk Office Directory OSE student finance GIRO 6592 8511 6592 1189",
    },
    category: "Life",
    status: "available",
    url: "/support",
    icon: "support",
  },
  {
    id: "facilities",
    name: "Campus Facilities",
    description: "Lectorial rooms, showers, offices & study locations",
    planned: facilityPlans,
    category: "Campus",
    status: "soon",
    icon: "facilities",
  },
  {
    id: "gpa-calculator",
    name: "GPA Calculator",
    description: "Estimate your GPA from grades & credits",
    planned: [gpaPlan],
    category: "Study",
    status: "soon",
    icon: "calculator",
  },
];

export const defaultFavourites = ["in4sit", "xsite", "rbs", "map"];
export const categories = ["All", "Study", "Campus", "Life", "Career"] as const;

const sectionNames: Record<string, string> = {
  instagram: "SIT Instagram accounts",
  "community-title": "Voices of SIT Punggol",
  medihub: "Howden MediHub",
  pulse: "Brightspace Pulse",
  timetable: "SIT Timetable Grabber",
  counselling: "Counselling and mindline SIT",
  accessibility: "Accessibility and exam arrangements",
  "financial-aid": "Bursaries, loans and grants",
  enquiries: "General enquiries and Estates",
};

export function searchServices(category: string, query: string): Service[] {
  const term = query.trim().toLowerCase()
    .replace(/\band\b/g, "&")
    .replace(/^(?:\+65\s*)?(\d{4})(\d{4})$/, "$1 $2");
  return services.flatMap(service => {
    if (category !== "All" && service.category !== category) return [];
    if (service.name.toLowerCase().startsWith(term)) return [service];
    if (service.sections && service.url) {
      const match = Object.entries(service.sections).find(([, terms]) =>
        terms.toLowerCase().includes(term),
      );
      if (match) return [{
        ...service,
        description: sectionNames[match[0]] ?? service.description,
        url: `${service.url}#${match[0]}`,
      }];
    }
    if (`${service.name} ${service.description} ${service.category}`.toLowerCase().includes(term)) {
      return [service];
    }
    const plan = service.planned?.find((item) => item.toLowerCase().includes(term));
    return plan ? [{ ...service, description: plan }] : [];
  });
}
