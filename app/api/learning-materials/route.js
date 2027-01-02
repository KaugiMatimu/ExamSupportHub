import { NextResponse } from "next/server";
import { readLearningMaterials } from "../../../lib/learning-materials";

export async function GET() {
  try {
    return NextResponse.json({ materials: await readLearningMaterials() });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load learning materials." }, { status: 500 });
  }
}
