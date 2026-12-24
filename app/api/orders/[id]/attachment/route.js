import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../../lib/auth";
import { readOrderAttachment } from "../../../../../lib/order-attachments";
import { readOrders } from "../../../../../lib/orders";

export const runtime = "nodejs";

function encodeFilename(name) {
  return encodeURIComponent(name).replace(/[!'()*]/g, (character) => (
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  ));
}

export async function GET(_request, { params }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const order = (await readOrders()).find((item) => item.id === id);
    if (!order?.attachment?.id || !order.attachment.name) {
      return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
    }

    const bytes = await readOrderAttachment(order.attachment.id);
    return new NextResponse(bytes, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="attachment"; filename*=UTF-8''${encodeFilename(order.attachment.name)}`,
        "Content-Length": String(bytes.length),
        "Content-Type": "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error.code === "ENOENT") {
      return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
    }
    console.error(error);
    return NextResponse.json({ error: "Unable to download the attachment." }, { status: 500 });
  }
}
