import type { SocialIconName } from "../components/SocialIcon";
import { directory } from "./club-directory";
import { clubRecords } from "./club-profiles";
import { pageMeta } from "./site";

export const instagram = (handle: string) => `https://www.instagram.com/${handle}/`;

type Person = {
  name: string;
  role: string;
  course?: string;
  /** Instagram carousel position. Omit for the cover. People on the same slide share a card. */
  slide?: number;
  slideHeight?: number;
};

export type Introduction = {
  post: string;
  image: string;
  height: number;
  label?: string;
  /** Position in a nine-post Instagram picture, counting from the top left. */
  tile?: number;
  people: Person[];
};

/** Keep roster order even when the officers appear in a different order on Instagram. */
export function introductionCards(source: Introduction): Introduction[] {
  if (!source.people.some((person) => person.slide)) return [source];
  const cards = new Map<number, Introduction>();
  for (const person of source.people) {
    const slide = person.slide ?? 1;
    let card = cards.get(slide);
    if (!card) {
      card = {
        post: slide === 1 ? source.post : source.post + "?img_index=" + slide,
        image: slide === 1 ? source.image : source.image + "-" + slide,
        height: person.slideHeight ?? source.height,
        people: [],
      };
      cards.set(slide, card);
    }
    card.people.push(person);
  }
  return [...cards.values()];
}

type Member = Person & Pick<Introduction, "image" | "post">;

function individual({ image, post, ...person }: Member): Introduction {
  return { image, post, height: 600, people: [person] };
}

export type Photo = {
  image: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type VanguardPillar = {
  name: string;
  postId: string;
  members: { name: string; role?: string }[];
};

export type ClubPost = {
  date: string;
  title: string;
  text?: string;
  url: string;
  image?: string;
  alt?: string;
  height?: number;
};

type Identity = {
  slug: string;
  handle: string;
  /** Related interests, alternative names and common abbreviations for the directory. */
  keywords: string[];
  initials?: string;
  noInstagram?: boolean;
  links: { icon: SocialIconName; label: string; url: string }[];
};

export type ClubRecord = Identity & {
  quote?: string;
  quoteUrl?: string;
  activity?: ClubPost;
  achievements?: { competition: string; result: string }[];
  /** Use the published term or team title when the default AY25/26 EXCO label would be misleading. */
  introductionHeading?: string;
  introductions?: Introduction[];
};

export type Profile = { name: string; type: string } & (
  | (Identity & {
      programme: string;
      roles: string[];
      room: Photo;
      events: Photo[];
      pillars: VanguardPillar[];
    })
  | (ClubRecord & { description: string })
);

const ieeePost = instagram("ieee.sit") + "p/DTolRyxE4tO/";
const cdm = instagram("sit_cdm");

function cdmMember(name: string, role: string, post: string): Member {
  return {
    name,
    role,
    course: "Communication and Digital Media",
    image: "cdm-" + name.toLowerCase().replaceAll(" ", "-"),
    post: cdm + "p/" + post + "/",
  };
}

const pilotProfiles: Profile[] = [
  {
    slug: "vanguard",
    name: "SIT Vanguard",
    handle: "sit.vanguard",
    keywords: ["VG", "student leadership", "student representation", "campus traditions", "student feedback"],
    type: "Leadership",
    programme: "AY26/27 Vanguard Programme",
    roles: [
      "Represent the student voice and bridge staff perspectives with student feedback.",
      "Build a unified community through fronting key SIT traditions with the Office of SITizen Experience.",
      "Represent SIT externally as SITizen Ambassadors.",
      "Develop student leaders and identify potential Vanguards.",
    ],
    links: [{ icon: "linktree", label: "Linktree", url: "https://linktr.ee/sit.vanguard" }],
    room: {
      image: "vanguard-room",
      alt: "Work tables, beanbags and a sofa in the Vanguard room",
      caption:
        "Our home away from home, the Vanguard room! You might catch some of us hanging out here a little too often...",
      width: 1200,
      height: 900,
    },
    // Slide 2 of each post identifies the AY25/26 members.
    pillars: [
      {
        name: "Campus Connection",
        postId: "Dhabc8Wn_QG",
        members: [
          { name: "Alani", role: "Helix" },
          { name: "Zhi Rong", role: "HR & Publicity" },
          { name: "Livia", role: "Club Fair" },
          { name: "Lashika", role: "Day Zero" },
        ],
      },
      {
        name: "Arts",
        postId: "DhabR92HzCA",
        members: [
          { name: "Jiemin" },
          { name: "Sarah" },
          { name: "Huiying" },
          { name: "James" },
        ],
      },
      {
        name: "Sports",
        postId: "DhabCtRH7Xm",
        members: [
          { name: "Celine" },
          { name: "Kalai" },
          { name: "Mashoud" },
          { name: "Hwee Wen" },
          { name: "Akmal" },
        ],
      },
      {
        name: "Leadership Development",
        postId: "DhaZlizH9ml",
        members: [{ name: "Jun Yu" }, { name: "En Yi" }],
      },
      {
        name: "Student Organisations",
        postId: "DhaYv0on7gd",
        members: [
          { name: "Naveen" },
          { name: "Caitlyn" },
          { name: "Jeslyn" },
          { name: "Ashley" },
          { name: "Anshul" },
          { name: "Lalithhaa" },
          { name: "Yong Ting" },
          { name: "Cheyenne" },
          { name: "Hinmun" },
        ],
      },
      {
        name: "Wellness",
        postId: "DhaYlhqH-AF",
        members: [
          { name: "Xujie", role: "Publicity & Media" },
          { name: "Cong Ying", role: "xSiTe micro modules" },
          { name: "Fong Yi", role: "Oasis & Lounge" },
        ],
      },
    ],
    events: [
      {
        image: "odyssey-2026",
        caption: "Odyssey ’26",
        alt: "Odyssey participants holding the red SIT flag beneath a mural of rafters",
        width: 1200,
        height: 800,
      },
      {
        image: "new-leaders-briefing-2026",
        caption: "New Leaders’ Briefing (NLB)",
        alt: "The briefing team in Vanguard shirts in front of a red wall",
        width: 1280,
        height: 720,
      },
      {
        image: "sams-orientation",
        caption: "SAms Orientation",
        alt: "SITizen Ambassadors posing in two rows at orientation",
        width: 1200,
        height: 800,
      },
      {
        image: "pdd-opening-festival",
        caption: "PDD Opening Festival",
        alt: "Students showing their souvenirs at the Punggol Digital District festival booths",
        width: 810,
        height: 1080,
      },
    ],
  },
  {
    slug: "ieee",
    name: "IEEE SIT Student Branch",
    handle: "ieee.sit",
    keywords: ["IEEE", "electrical engineering", "electronics engineering", "engineering society"],
    type: "Student Industry Chapters",
    quote: "Promoting IEEE’s mission through events & seminars at SIT.",
    description:
      "The student branch of the Institute of Electrical and Electronics Engineers brings students together for workshops, industry visits and talks with engineers.",
    links: [],
    activity: {
      date: "1 July 2026",
      title: "Inside YTL PowerSeraya",
      text: "In May, the branch and the Electrical Power Engineering SMC took students behind the scenes at a power station.",
      url: instagram("sitepesmc") + "p/DaRe-kgE8Df/",
      image: "ieee-visit",
      height: 600,
      alt: "Students visiting the YTL PowerSeraya power station",
    },
    // Each slide of this single post introduces a different member.
    introductions: [
      {
        name: "Christopher Raphael Chan Sheng",
        role: "President",
        course: "Electrical Power Engineering",
        image: "ieee-christopher",
        post: ieeePost,
      },
      {
        name: "Muhammad Irfan Bin Mohd Ikhlash",
        role: "Vice-President",
        course: "Electrical Power Engineering",
        image: "ieee-irfan",
        post: ieeePost + "?img_index=2",
      },
      {
        name: "Tee Zi Jing",
        role: "Secretary",
        course: "Electrical and Electronic Engineering",
        image: "ieee-zi-jing",
        post: ieeePost + "?img_index=3",
      },
      {
        name: "D Yang Eng",
        role: "Logistics",
        course: "Electronics and Data Engineering",
        image: "ieee-yang-eng",
        post: ieeePost + "?img_index=4",
      },
      {
        name: "Eu Yan Jin",
        role: "Safety IC",
        course: "Electronics and Data Engineering",
        image: "ieee-yan-jin",
        post: ieeePost + "?img_index=5",
      },
    ].map(individual),
  },
  {
    slug: "cdm",
    name: "Communication and Digital Media SMC",
    handle: "sit_cdm",
    keywords: ["CDM", "communications", "media studies", "digital communications", "content creation"],
    type: "Student Management Committees",
    quote: "We’re here to foster a strong and connected CDM community",
    quoteUrl: cdm + "p/DTugxM0k_HI/",
    description:
      "The Student Management Committee represents Communication and Digital Media students. It raises academic concerns with lecturers, organises welfare activities and welcomes new students.",
    links: [],
    activity: {
      date: "22 September 2026",
      title: "Day One at the beach",
      text: "The committee welcomed new CDM students with beach games and a water balloon challenge.",
      url: cdm + "reel/DdlaoDNTpv3/",
      image: "cdm-day-one",
      height: 360,
      alt: "CDM students posing for a group photo on the beach",
    },
    introductions: [
      cdmMember("Ashley", "President", "DTzpgxfE5xx"),
      cdmMember("Jeremiah", "Vice-President (Academic)", "DTr7tYRE2vl"),
      cdmMember("Mubien", "Vice-President (Engagement & Safety)", "DTr7xuWE7Ze"),
      cdmMember("Cheralyn", "Vice-President (Industry & Community)", "DTr7ws3ExYt"),
      cdmMember("Hanira", "Secretary", "DTzpmkPkzLg"),
      cdmMember("Khine", "Treasurer", "DTzpSY1EwCn"),
      cdmMember("Stella", "Publicity Head", "DTug3NpE3yP"),
      cdmMember("Brendan", "Logistics Officer", "DTugoIrAl9p"),
      cdmMember("Russell", "Year 1 Representative", "DTxFWkUE7xZ"),
      cdmMember("Abdul Rahim", "Year 2 Representative", "DTxFNPIk3Lc"),
    ].map(individual),
  },
];

// A varsity team and its recreational club can share an account and a profile.
export const profiles: Profile[] = [
  ...pilotProfiles,
  ...clubRecords.map((record) => {
    const { title, description } = pageMeta["/find-your-tribe/" + record.slug];
    const types = directory
      .filter(({ entries }) => entries.some(({ handle }) => handle === record.handle))
      .map(({ type }) => type);
    return { ...record, name: title, description, type: types.join(" · ") };
  }),
];

export const profileByHandle = new Map(profiles.map((club) => [club.handle, club]));

function words(text: string) {
  return text.toLowerCase()
    .normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// A short keyword such as OT should find Occupational Therapy, not Photo and Media.
const shortKeywords = new Map<string, Set<string>>();
const interests = new Map<string, string[]>();
for (const club of profiles) {
  const details = "description" in club ? [club.description] : club.roles;
  const phrases = [club.name, ...club.keywords, ...details];
  interests.set(club.handle, phrases.map((phrase) => ` ${words(phrase)} `));
  for (const keyword of club.keywords) {
    if (keyword.length > 3) continue;
    const key = keyword.toLowerCase();
    const handles = shortKeywords.get(key) ?? new Set<string>();
    handles.add(club.handle);
    shortKeywords.set(key, handles);
  }
}

export function searchClubs(query: string) {
  const term = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!term) return directory;
  const category = directory.find(({ type }) => type.toLowerCase() === term);
  if (category) return [category];

  const exact = shortKeywords.get(term);
  const interest = words(term);
  // Short queries match the start of a name or a whole word in the description.
  // For example, "art" finds Performing Arts but skips Darts and "martial arts".
  const short = interest.length > 0 && interest.length <= 3;
  const prefix = short ? ` ${interest} ` : ` ${interest}`;
  function matchesLabel(label: string) {
    if (short) return ` ${words(label)}`.includes(` ${interest}`);
    return label.toLowerCase().includes(term);
  }
  return directory
    .map(({ type, entries }) => ({
      type,
      entries: entries.filter(({ name, handle, cluster }) => {
        if (exact) return exact.has(handle);
        if (term.startsWith("@")) return handle.toLowerCase().startsWith(term.slice(1));
        const labels = [name, handle, type, cluster, profileByHandle.get(handle)?.name];
        return labels.some((label) => label && matchesLabel(label)) ||
          (interest.length >= 2 && interests.get(handle)?.some((phrase) => phrase.includes(prefix)));
      }),
    }))
    .filter((group) => group.entries.length);
}
