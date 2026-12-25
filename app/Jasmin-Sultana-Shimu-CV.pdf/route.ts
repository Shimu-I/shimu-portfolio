import { cleanCv, CV_DEMO, CV_NAME } from "@/lib/cv";
import { fetchSetting } from "@/lib/supabase";

// Published changes show at once.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { file } = cleanCv(await fetchSetting("cv").catch(() => null)).value;
  if (file) {
    const stored = await fetch(file, { cache: "no-store" }).catch(() => null);
    // passed on from this address, so Download saves it under the CV's name
    if (stored?.ok)
      return new Response(stored.body, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${CV_NAME}"`,
          "Cache-Control": "public, max-age=0, must-revalidate",
        },
      });
    return new Response("The CV is not available just now.", { status: 502 });
  }
  return Response.redirect(new URL(CV_DEMO, request.url), 307);
}
