/**
 * Single source of truth for personal details shown on the site.
 * Everything here comes from the supplied professional profile — nothing is inferred.
 */
export const profile = {
  // VERIFY BEFORE PUBLISHING: a separate description in the source material uses the
  // name "Atif Sultan Khan". It has NOT been treated as an alternate name and only the
  // LinkedIn heading name is published. Confirm the preferred name with Atif.
  name: "Atif Ullah Khan",
  initials: "AK",
  role: "Software Engineer",
  organization: "Wipro",
  specialization: "Backend Database Administration",
  location: "Hyderabad, Telangana, India",
  shortLocation: "Hyderabad, India",
  timeZone: "Asia/Kolkata",
  coordinates: "17.385° N  78.487° E",
  linkedin: "https://www.linkedin.com/in/khanatif/",
  linkedinLabel: "linkedin.com/in/khanatif",
  discipline: "Database Administration / Backend Engineering",
  footerDiscipline: "Database Administration & Backend Engineering",
  intro:
    "I am a database administration and backend engineering professional specializing in SQL and NoSQL technologies, backend database systems, and enterprise data infrastructure.",
  coreStack: ["MongoDB", "Oracle", "Microsoft SQL Server", "Elasticsearch"],
  summary: {
    lede: "With experience across database administration, backend systems, and enterprise data technologies, I have worked with organizations including Wipro, Birlasoft, Formidium, and GAMAN Software Solutions.",
    body: [
      "My technical background spans SQL and NoSQL database ecosystems, database infrastructure, cloud platforms, automation, and backend data administration.",
      "My professional journey reflects experience across hands-on database administration, team leadership, and technical consulting.",
    ],
  },
} as const;

export const education = {
  institution: "Jawaharlal Nehru Technological University, Hyderabad",
  degree: "Bachelor of Technology (B.Tech)",
  // Reproduced exactly as listed — do not "correct" to Computer Science.
  field: "Civil Engineering Technologies/Technicians",
  start: 2010,
  end: 2014,
} as const;

export const siteConfig = {
  /** Shows a small "concept preview" note in the footer. Set false once approved. */
  isConceptPreview: true,
  /** At-a-glance chronology chart above the career timeline (makes overlaps visible). */
  showChronology: true,
};

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;
