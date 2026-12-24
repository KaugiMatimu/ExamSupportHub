import { NextResponse } from "next/server";
import { createReview, readReviews } from "../../../lib/reviews";

export async function GET() {
  try {
    const reviews = (await readReviews()).filter((review) => review.status === "Approved");
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load reviews." }, { status: 500 });
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const rating = body?.rating;
  if (name.length > 80) return NextResponse.json({ error: "Name must be 80 characters or fewer." }, { status: 400 });
  if (text.length < 20 || text.length > 1200) {
    return NextResponse.json({ error: "Review must be between 20 and 1,200 characters." }, { status: 400 });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Choose a rating from 1 to 5 stars." }, { status: 400 });
  }
  if (body?.consent !== true) {
    return NextResponse.json({ error: "Please confirm your review may be published if approved." }, { status: 400 });
  }

  try {
    const review = await createReview({ name, rating, text });
    return NextResponse.json({ review: { id: review.id, status: review.status } }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save your review." }, { status: 500 });
  }
}
