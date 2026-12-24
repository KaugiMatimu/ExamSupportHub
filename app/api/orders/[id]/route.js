import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { deleteOrder, updateOrder } from "../../../../lib/orders";

const statuses = ["New", "In Progress", "Completed", "Cancelled"];

export async function PATCH(request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  if (!statuses.includes(body.status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const order = await updateOrder((await params).id, body.status);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order });
}

export async function DELETE(_request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const deleted = await deleteOrder((await params).id);
  if (!deleted) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
