import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../lib/auth";
import { createOrder, readOrders } from "../../../lib/orders";
import {
  deleteOrderAttachment,
  InvalidOrderAttachmentError,
  MAX_ORDER_ATTACHMENT_BYTES,
  saveOrderAttachment,
} from "../../../lib/order-attachments";

const requiredFields = ["name", "phone", "supportType", "subject"];

export const runtime = "nodejs";

export async function POST(request) {
  const contentType = request.headers.get("content-type") || "";
  const contentLength = Number(request.headers.get("content-length"));
  if (contentType.includes("multipart/form-data") && Number.isFinite(contentLength) && contentLength > MAX_ORDER_ATTACHMENT_BYTES + 256 * 1024) {
    return NextResponse.json({ error: "The attachment is too large. Maximum size is 5 MB." }, { status: 413 });
  }

  let body = null;
  let formData;
  try {
    if (contentType.includes("application/json")) {
      body = await request.json();
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
      }
    } else {
      formData = await request.formData();
    }
  } catch {
    const message = contentType.includes("application/json") ? "Invalid JSON body." : "Invalid form submission.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const getValue = (field) => formData ? formData.get(field) : body[field];
  const values = Object.fromEntries(requiredFields.map((field) => {
    const value = getValue(field);
    return [field, typeof value === "string" ? value.trim() : ""];
  }));
  const missing = requiredFields.filter((field) => !values[field]);
  if (missing.length) {
    return NextResponse.json({ error: "Please complete all required fields.", fields: missing }, { status: 400 });
  }
  if (values.name.length > 80 || values.phone.length > 30 || values.supportType.length > 120 || values.subject.length > 120) {
    return NextResponse.json({ error: "One or more fields exceed the allowed length." }, { status: 400 });
  }

  const attachmentField = formData ? formData.get("attachment") : null;
  let attachmentFile = null;
  if (attachmentField !== null && attachmentField !== "") {
    if (typeof attachmentField === "string" || typeof attachmentField.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Invalid attachment." }, { status: 400 });
    }
    if (attachmentField.name || attachmentField.size > 0) attachmentFile = attachmentField;
  }

  let attachment = null;
  try {
    if (attachmentFile) attachment = await saveOrderAttachment(attachmentFile);
    const order = await createOrder({
      ...values,
      deadline: typeof getValue("deadline") === "string" ? getValue("deadline").slice(0, 20) : "",
      studyGoal: typeof getValue("studyGoal") === "string" ? getValue("studyGoal").slice(0, 1000) : "",
      attachment,
    });
    return NextResponse.json({
      order: {
        ...order,
        attachment: order.attachment ? {
          name: order.attachment.name,
          contentType: order.attachment.contentType,
          size: order.attachment.size,
        } : null,
      },
    }, { status: 201 });
  } catch (error) {
    if (attachment?.id) {
      try {
        await deleteOrderAttachment(attachment.id);
      } catch (cleanupError) {
        console.error("Unable to remove an attachment after request submission failed.", cleanupError);
      }
    }
    if (error instanceof InvalidOrderAttachmentError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return NextResponse.json({ error: "Unable to save your request." }, { status: 500 });
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json({ orders: await readOrders() });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}
