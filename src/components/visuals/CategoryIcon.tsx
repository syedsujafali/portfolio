import type { CategoryId } from "@/data/skills";

/* Custom 1.2px line icons, drawn for this site rather than taken from an icon set. */
const paths: Record<CategoryId, React.ReactNode> = {
  databases: (
    <>
      <ellipse cx="14" cy="7" rx="10" ry="3.5" />
      <path d="M4 7v18c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5V7" />
      <path d="M4 13c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5M4 19c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5" />
      <path d="M27 10h3M27 16h3M27 22h3" />
    </>
  ),
  cloud: (
    <>
      <path d="M9 20a5.5 5.5 0 0 1-.6-11A7.5 7.5 0 0 1 23 8.5 5.8 5.8 0 0 1 23.5 20Z" />
      <path d="M16 20v4M7 24h18M7 24v3M16 24v3M25 24v3" />
      <path d="M5.5 27h3v3h-3zM14.5 27h3v3h-3zM23.5 27h3v3h-3z" />
    </>
  ),
  automation: (
    <>
      <path d="M2.5 13h6v6h-6zM13 3.5h6v6h-6zM23.5 13h6v6h-6zM13 22.5h6v6h-6z" />
      <path d="M5.5 13V6.5H13M19 6.5h7.5V13M26.5 19v6.5H19M13 25.5H5.5V19" />
      <path d="m10.5 4.5 2.5 2-2.5 2M21.500 23.500 19 25.5l2.500 2" />
    </>
  ),
  operations: (
    <>
      <path d="M5.2 11A12 12 0 1 1 4 16" />
      <path d="M4 6v5.5h5.5" />
      <ellipse cx="16" cy="12" rx="5" ry="2" />
      <path d="M11 12v8c0 1.1 2.2 2 5 2s5-.9 5-2v-8M11 16c0 1.1 2.2 2 5 2s5-.9 5-2" />
    </>
  ),
  analytics: (
    <>
      <path d="M3 3v26h26" />
      <path d="M8 29v-8h4v8M15 29V16h4v13M22 29V10h4v19" />
      <path d="m7 16 7-7 5 3 8-8" />
      <circle cx="27" cy="4" r="1.6" />
    </>
  ),
};

export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      {paths[id]}
    </svg>
  );
}
