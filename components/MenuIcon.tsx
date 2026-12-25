// The picture beside each menu item. It is chosen from the item's address and
// name, so items added in the admin get one too.
const icons: [RegExp, string][] = [
  [/^\/$|\bhome\b/, "M3 11.500 12 4l9 7.500M5.500 10v9.500h5v-5h3v5h5V10"],
  [/project/, "M3 6h6l2 2.500h10V19H3z"],
  [
    /\bcv\b|resume/,
    "M6 3h9l4 4v14H6zM14 3v5h5M9.500 12.500h6M9.500 16.500h6M9.500 8.500h2",
  ],
  [
    /certif|course/,
    "M12 14a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11zM8.500 13 7 21l5-2.500L17 21l-1.500-8",
  ],
  [/contact|mail|hire/, "M3 5.500h18v13H3zM3.500 6.500l8.500 7 8.500-7"],
  [
    /educat|school|study/,
    "M2 9l10-5 10 5-10 5zM6 11.500V16c3 2.500 9 2.500 12 0v-4.500M22 9v6",
  ],
  [/experience|work|job|journey/, "M4 8h16v11H4zM9 8V5h6v3M4 13h16"],
  [
    /tool|skill/,
    "M14.500 6.500a4 4 0 0 0 5 5L11 20a2.100 2.100 0 0 1-3-3l8.500-8.500M14.500 6.500a4 4 0 0 1 5-3l-2.500 2.500.5 2 2 .5 2-2",
  ],
  [/youtube|video|interest|watch/, "M3 6h18v12H3zM10 9.500l5 2.500-5 2.500z"],
  [
    /achiev|award/,
    "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 20h8",
  ],
  [
    /research|publi|paper|teach|blog/,
    "M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zM12 6v14",
  ],
];
// anything else is a star
const star =
  "M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z";

export default function MenuIcon({
  label,
  url,
}: {
  label: string;
  url: string;
}) {
  const address = url.toLowerCase();
  const match =
    icons.find(([words]) => words.test(address)) ??
    icons.find(([words]) => words.test(label.toLowerCase()));
  return (
    <span className="nav-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={match?.[1] ?? star} />
      </svg>
    </span>
  );
}
