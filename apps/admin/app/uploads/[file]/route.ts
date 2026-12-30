import { readUpload } from "@lap/server";

/* Serves files saved by the upload endpoint from the shared storage folder. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const result = await readUpload(file);
  if (!result) return new Response("Not found", { status: 404 });

  return new Response(result.body, {
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
