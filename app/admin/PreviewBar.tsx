import Link from "next/link";

export default function PreviewBar({ back }: { back: string }) {
  return (
    <div className="cms-preview">
      <span>Preview. Visitors cannot see this.</span>
      <Link href={back} className="cms-button">
        Back to editing
      </Link>
    </div>
  );
}
