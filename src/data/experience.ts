/**
 * Employment records, reproduced exactly as supplied.
 *
 * VERIFY BEFORE PUBLISHING — several periods overlap:
 *   • Wipro (Aug 2022 – Present) overlaps Birlasoft (until Aug 2023) and Formidium (until Oct 2022)
 *   • Birlasoft (from Nov 2021) overlaps Formidium (until Oct 2022)
 *   • Formidium (from Jan 2021) overlaps GAMAN (until Jun 2021)
 * Dates have not been altered and no explanation has been invented. Please confirm
 * these with Atif before the site is published.
 */
export type YearMonth = [year: number, month: number];

export type Position = {
  id: string;
  company: string;
  companySuffix?: string;
  position: string;
  employment: string;
  start: YearMonth;
  /** null = present */
  end: YearMonth | null;
  duration: string;
  location: string;
  arrangement?: string;
  specialization?: string;
  description?: string;
  skills: string[];
};

export const experience: Position[] = [
  {
    id: "wipro",
    company: "Wipro",
    position: "Software Engineer",
    employment: "Full-time",
    start: [2022, 8],
    end: null,
    duration: "August 2022 – Present",
    location: "Hyderabad, Telangana, India",
    specialization: "Senior Software Consultant – Backend DBA – MongoDB – Oracle – GoldenGate.",
    skills: ["MongoDB", "Oracle Database", "Oracle GoldenGate", "Backend Database Administration"],
  },
  {
    id: "birlasoft",
    company: "Birlasoft",
    position: "Lead Database Administrator",
    employment: "Full-time",
    start: [2021, 11],
    end: [2023, 8],
    duration: "November 2021 – August 2023",
    location: "Hyderabad, Telangana, India",
    skills: [
      "Microsoft SQL Server",
      "Jenkins",
      "MongoDB",
      "Oracle Database",
      "Elasticsearch",
      "Oracle Exadata",
      "Python Automation",
    ],
  },
  {
    id: "formidium",
    company: "Formidium",
    position: "Database Administrator Team Lead",
    employment: "Full-time",
    start: [2021, 1],
    end: [2022, 10],
    duration: "January 2021 – October 2022",
    location: "Jaipur, Rajasthan, India",
    arrangement: "Remote",
    skills: [
      "Microsoft SQL Server",
      "Amazon Web Services",
      "MongoDB",
      "Oracle Database",
      "Elasticsearch",
      "Microsoft Azure",
    ],
  },
  {
    id: "gaman",
    company: "GAMAN Software Solutions",
    companySuffix: "Private Limited",
    position: "Database Administrator",
    employment: "Full-time",
    start: [2015, 5],
    end: [2021, 6],
    duration: "May 2015 – June 2021",
    location: "Hyderabad, Telangana, India",
    arrangement: "Hybrid",
    description: "Full-stack and DBA responsibilities for SQL and NoSQL systems.",
    skills: [
      "Jenkins",
      "MongoDB",
      "MongoDB Atlas",
      "Python",
      "NoSQL",
      "Microsoft Power BI",
      "Oracle Database",
      "Elasticsearch",
    ],
  },
];
