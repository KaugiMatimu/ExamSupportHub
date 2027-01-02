import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../../lib/auth";
import { deleteLearningMaterial } from "../../../../../lib/learning-materials";

export async function DELETE(_request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const deleted = await deleteLearningMaterial((await params).id);
    if (!deleted) return NextResponse.json({ error: "Learning material not found." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to delete the learning material." }, { status: 500 });
  }
}
