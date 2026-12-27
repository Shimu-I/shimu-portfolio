const paths = {
  dashboard: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  projects: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14",
  certificates:
    "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.500 14L7 22l5-3 5 3-1.500-8",
  hero: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  sections: "M4 4h16v5H4zM4 13h7v7H4zM15 13h5v7h-5z",
  settings:
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  design:
    "M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2-.600-1.200.200-2 1.500-2h2a4 4 0 0 0 4-4c0-5.500-4-10-9-10zM7.500 12h.01M10 8h.01M15 8h.01",
  own: "M4 4h16v16H4zM12 8v8M8 12h8",
  messages: "M3 5h18v14H3zM3 7l9 7 9-7",
  analytics: "M5 20v-6M12 20V9M19 20V4",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
  plus: "M12 5v14M5 12h14",
  eye: "M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  out: "M14 4h6v6M20 4l-9 9M19 14v6H4V5h6",
  exit: "M10 4H4v16h6M15 8l4 4-4 4M19 12H9",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
};
export type IconName = keyof typeof paths;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="cms-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
