// The decoration of the menu bar: a large snow crystal in the left corner, two
// little ones beside it, and soft drifts along the bottom.

// one of the six arms, pointing up from the middle of a 100 by 100 square
const arm =
  "M50 50V5M50 38l-9-8M50 38l9-8M50 27l-11-10M50 27l11-10M50 16l-7-7M50 16l7-7" +
  "M43 32.200v-6M57 32.200v-6M42.500 20.200v-6M57.500 20.200v-6" +
  "M50 8l-3-3.500L50 1l3 3.500z";

function Crystal({ className }: { className: string }) {
  return (
    <svg className={`nav-crystal ${className}`} viewBox="0 0 100 100">
      <g
        fill="none"
        stroke="#d9ecff"
        strokeWidth="1.700"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <path key={turn} d={arm} transform={`rotate(${turn} 50 50)`} />
        ))}
        <path
          d="M50 39l9.500 5.500v11L50 61l-9.500-5.500v-11z"
          fill="rgba(140,190,255,0.35)"
        />
        <path d="M50 44.500l4.800 2.750v5.500L50 55.500l-4.800-2.750v-5.500z" />
      </g>
    </svg>
  );
}

export default function NavArt() {
  return (
    <div className="nav-art" aria-hidden="true">
      <svg
        className="nav-drift"
        viewBox="0 0 1200 30"
        preserveAspectRatio="none"
      >
        <path
          d="M0 12C90 2 150 30 260 27S420 30 520 30H700c90 0 130-4 200-12s130 8 190-2 80-12 110-8v22H0z"
          fill="rgba(96,128,255,0.22)"
        />
        <path
          d="M0 22C110 12 190 32 330 29h520c100 1 150-20 230-9s90-6 120-4v14H0z"
          fill="rgba(160,190,255,0.2)"
        />
      </svg>
      <Crystal className="large" />
      <Crystal className="small one" />
      <Crystal className="small two" />
    </div>
  );
}
