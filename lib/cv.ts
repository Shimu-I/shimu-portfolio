import { supabaseEnv } from "./supabase-env";

// The address of the CV. app/Jasmin-Sultana-Shimu-CV.pdf/route.ts answers it
// with the file uploaded at /admin/cv, or the demo until there is one.
export const CV_PDF = "/Jasmin-Sultana-Shimu-CV.pdf";
export const CV_NAME = "Jasmin-Sultana-Shimu-CV.pdf";
export const CV_DEMO = "/cv-demo.pdf";

// Only a file in this site's own storage is served; "" means the demo.
export function cleanCv(input: unknown): { value: { file: string } } {
  const file = String((input as { file?: unknown })?.file ?? "");
  const env = supabaseEnv();
  const ours =
    env && file.startsWith(`${env.url}/storage/v1/object/public/media/cv/`);
  return { value: { file: ours ? file : "" } };
}
