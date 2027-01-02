import { NextResponse } from "next/server";
import { readPublicStoredFile } from "../../../../lib/media";

export const runtime = "nodejs";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request, { params }) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return new NextResponse(null, { status: 404 });

  try {
    const file = await readPublicStoredFile(id);
    if (!file) return new NextResponse(null, { status: 404 });
    return new NextResponse(file.bytes, {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(file.size),
        "Content-Type": file.contentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load the image." }, { status: 500 });
  }
}
