import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { deleteReview, updateReviewStatus } from "../../../../lib/reviews";

const statuses = ["Approved", "Rejected"];

export async function PATCH(request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!statuses.includes(body?.status)) return NextResponse.json({ error: "Invalid review status." }, { status: 400 });

  try {
    const review = await updateReviewStatus((await params).id, body.status);
    if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
    return NextResponse.json({ review });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to update the review." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const deleted = await deleteReview((await params).id);
    if (!deleted) return NextResponse.json({ error: "Review not found." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to delete the review." }, { status: 500 });
  }
}
