import { ensureDatabaseSchema, getDatabase } from "./database";

function mapOrder(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    supportType: row.support_type,
    subject: row.subject,
    deadline: row.deadline,
    studyGoal: row.study_goal,
    attachment: row.attachment_id ? {
      id: row.attachment_id,
      name: row.attachment_name,
      contentType: row.attachment_content_type,
      size: row.attachment_size,
    } : null,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function readOrders() {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
  return rows.map(mapOrder);
}

export async function createOrder(input) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const order = {
    id: `EG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    name: input.name,
    phone: input.phone,
    supportType: input.supportType,
    subject: input.subject,
    deadline: input.deadline || "",
    studyGoal: input.studyGoal || "",
    attachment: input.attachment || null,
    status: "New",
    createdAt: new Date().toISOString(),
  };
  const [row] = await sql`
    INSERT INTO orders (
      id, name, phone, support_type, subject, deadline, study_goal, attachment_id,
      attachment_name, attachment_content_type, attachment_size, status, created_at
    )
    VALUES (
      ${order.id}, ${order.name}, ${order.phone}, ${order.supportType}, ${order.subject},
      ${order.deadline}, ${order.studyGoal}, ${order.attachment?.id || null},
      ${order.attachment?.name || null}, ${order.attachment?.contentType || null},
      ${order.attachment?.size || null}, ${order.status}, ${order.createdAt}
    )
    RETURNING *
  `;
  return mapOrder(row);
}

export async function updateOrder(id, status) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const [row] = await sql`
    UPDATE orders SET status = ${status} WHERE id = ${id} RETURNING *
  `;
  return row ? mapOrder(row) : null;
}

export async function deleteOrder(id) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const deleted = await sql`
    WITH deleted_order AS (
      DELETE FROM orders WHERE id = ${id} RETURNING attachment_id
    ), deleted_attachment AS (
      DELETE FROM stored_files
      WHERE id = (SELECT attachment_id FROM deleted_order)
      RETURNING id
    )
    SELECT attachment_id FROM deleted_order
  `;
  return deleted.length > 0;
}
