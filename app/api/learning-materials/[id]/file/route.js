import { NextResponse } from "next/server";
import { readLearningMaterialFile } from "../../../../../lib/learning-materials";

export const runtime = "nodejs";

function encodeFilename(name) {
  return encodeURIComponent(name).replace(/[!'()*]/g, (character) => (
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  ));
}

export async function GET(_request, { params }) {
  const { id } = await params;

  try {
    const file = await readLearningMaterialFile(id);
    if (!file) return NextResponse.json({ error: "Learning material not found." }, { status: 404 });
    const disposition = file.contentType.startsWith("image/") ? "inline" : "attachment";
    return new NextResponse(file.bytes, {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "Content-Disposition": `${disposition}; filename="download"; filename*=UTF-8''${encodeFilename(file.fileName)}`,
        "Content-Length": String(file.size),
        "Content-Type": file.contentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load learning material." }, { status: 500 });
  }
}
