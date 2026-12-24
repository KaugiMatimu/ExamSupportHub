import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { deleteOrderAttachment } from "./order-attachments";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "orders.json");
let writeQueue = Promise.resolve();

export async function readOrders() {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeOrdersAtomically(orders) {
  await mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempFile, JSON.stringify(orders, null, 2), "utf8");
  await rename(tempFile, DATA_FILE);
}

export async function createOrder(input) {
  const result = writeQueue.then(async () => {
    const orders = await readOrders();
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
    await writeOrdersAtomically([order, ...orders]);
    return order;
  });
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function updateOrder(id, status) {
  const result = writeQueue.then(async () => {
    const orders = await readOrders();
    let found = false;
    const updated = orders.map((order) => {
      if (order.id !== id) return order;
      found = true;
      return { ...order, status };
    });
    if (!found) return null;
    await writeOrdersAtomically(updated);
    return updated.find((order) => order.id === id);
  });
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function deleteOrder(id) {
  const result = writeQueue.then(async () => {
    const orders = await readOrders();
    const orderToDelete = orders.find((order) => order.id === id);
    if (!orderToDelete) return false;
    const filtered = orders.filter((order) => order.id !== id);
    await writeOrdersAtomically(filtered);
    if (orderToDelete.attachment?.id) {
      try {
        await deleteOrderAttachment(orderToDelete.attachment.id);
      } catch (error) {
        console.error("Unable to remove the deleted order attachment.", error);
      }
    }
    return true;
  });
  writeQueue = result.catch(() => undefined);
  return result;
}
