import { NextResponse } from "next/server";
import { getCurrentUser, saveUpload } from "@lap/server";

/* POST /api/uploads with one "file" field. Only the signed-in role of this app may upload. */
export async function POST(request: Request) {
  const user = await getCurrentUser("ADMIN");
  if (!user) {
    return NextResponse.json({ error: "Sign in to upload files." }, { status: 401 });
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "The upload could not be read." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  }

  const result = await saveUpload(file);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ url: result.url, kind: result.kind }, { status: 201 });
}
