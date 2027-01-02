import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import {
  createLearningMaterial,
  InvalidLearningMaterialError,
  MAX_LEARNING_MATERIAL_BYTES,
  readLearningMaterials,
} from "../../../../lib/learning-materials";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json({ materials: await readLearningMaterials() });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load learning materials." }, { status: 500 });
  }
}

export async function POST(request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_LEARNING_MATERIAL_BYTES + 256 * 1024) {
    return NextResponse.json({ error: "The file is too large. Maximum size is 5 MB." }, { status: 413 });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload form." }, { status: 400 });
  }

  try {
    const material = await createLearningMaterial({
      title: formData.get("title"),
      description: formData.get("description"),
      file: formData.get("file"),
    });
    return NextResponse.json({ material }, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidLearningMaterialError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return NextResponse.json({ error: "Unable to publish the learning material." }, { status: 500 });
  }
}
