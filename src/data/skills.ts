/** Short factual definitions of each technology (not claims about proficiency). */
export const glossary: Record<string, string> = {
  MongoDB: "Document-oriented NoSQL database.",
  "Microsoft SQL Server": "Microsoft’s relational database management system.",
  "Oracle Database": "Oracle’s multi-model relational database.",
  Elasticsearch: "Distributed search and analytics engine.",
  NoSQL: "Non-relational models: document, key-value, wide-column and graph.",
  "MongoDB Atlas": "MongoDB’s managed cloud database service.",
  "Oracle Exadata": "Engineered hardware and software platform for Oracle Database.",
  SQL: "The query language of relational databases.",
  "Amazon Web Services (AWS)": "Amazon’s cloud computing platform.",
  "Amazon Web Services": "Amazon’s cloud computing platform.",
  "Microsoft Azure": "Microsoft’s cloud computing platform.",
  Python: "General-purpose language widely used for scripting.",
  "Python Automation": "Scripting repeatable operational tasks in Python.",
  Jenkins: "Open-source automation server for pipelines.",
  "Full-stack Development": "Building both the front end and back end of applications.",
  "Database Administration": "Keeping database systems available, secure and performant.",
  "Backend Database Administration": "Administration of the databases behind applications.",
  "Database Management": "Provisioning, organizing and maintaining data platforms.",
  "Backup & Recovery Systems": "Protecting data and restoring it when required.",
  RMAN: "Oracle Recovery Manager, Oracle’s backup and recovery utility.",
  Replication: "Keeping copies of data synchronized across servers.",
  "Oracle GoldenGate": "Real-time data replication and integration software.",
  Linux: "Operating system widely used to host database servers.",
  "Microsoft Power BI": "Microsoft’s business intelligence and reporting tool.",
  Consulting: "Technical advisory work.",
  "Information Technology": "Computing systems and services as a discipline.",
};

export type CategoryId = "databases" | "cloud" | "automation" | "operations" | "analytics";

export type Category = {
  id: CategoryId;
  title: string;
  short: string;
  summary: string;
  items: string[];
};

export const categories: Category[] = [
  {
    id: "databases",
    title: "Database Technologies",
    short: "Databases",
    summary: "Relational, document and search engines — the center of the work.",
    items: [
      "MongoDB",
      "Microsoft SQL Server",
      "Oracle Database",
      "Elasticsearch",
      "NoSQL",
      "MongoDB Atlas",
      "Oracle Exadata",
      "SQL",
    ],
  },
  {
    id: "cloud",
    title: "Cloud Platforms",
    short: "Cloud",
    summary: "Cloud platforms alongside the database stack, including MongoDB’s managed service.",
    items: ["Amazon Web Services (AWS)", "Microsoft Azure", "MongoDB Atlas"],
  },
  {
    id: "automation",
    title: "Automation & Development",
    short: "Automation",
    summary: "Scripting, pipelines and application work around the database.",
    items: ["Python", "Python Automation", "Jenkins", "Full-stack Development"],
  },
  {
    id: "operations",
    title: "Database Operations",
    short: "Operations",
    summary: "Running databases: administration, recovery, replication and the host system.",
    items: [
      "Database Administration",
      "Database Management",
      "Backup & Recovery Systems",
      "RMAN",
      "Replication",
      "Oracle GoldenGate",
      "Linux",
    ],
  },
  {
    id: "analytics",
    title: "Analytics & Consulting",
    short: "Analytics",
    summary: "Reporting, advisory work and the wider IT discipline.",
    items: ["Microsoft Power BI", "Consulting", "Information Technology"],
  },
];

/** Two counter-moving rows in the technology strip. */
export const technologyRows: { name: string; kind: string }[][] = [
  [
    { name: "MongoDB", kind: "document" },
    { name: "Oracle Database", kind: "relational" },
    { name: "Microsoft SQL Server", kind: "relational" },
    { name: "Elasticsearch", kind: "search" },
    { name: "AWS", kind: "cloud" },
    { name: "Microsoft Azure", kind: "cloud" },
  ],
  [
    { name: "Jenkins", kind: "pipelines" },
    { name: "Python", kind: "scripting" },
    { name: "MongoDB Atlas", kind: "managed cloud" },
    { name: "Oracle GoldenGate", kind: "replication" },
    { name: "Linux", kind: "operating system" },
    { name: "Power BI", kind: "reporting" },
  ],
];
