import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { readReviews } from "../../../../lib/reviews";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json({ reviews: await readReviews() });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load reviews." }, { status: 500 });
  }
}
