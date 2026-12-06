import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { PEOPLE } from "./model";

const LOGIN_MS = 15 * 60 * 1000;

async function logins() {
  const { getDb } = await import("./db.server");
  return (await getDb()).collection("logins");
}

function freshId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) id += alphabet[b % alphabet.length];
  return id;
}

function current(row: unknown) {
  const created = row && typeof row === "object" && "created" in row ? row.created : null;
  if (!(created instanceof Date)) return false;
  return Date.now() - created.getTime() <= LOGIN_MS;
}

export const lanAddress = createServerFn({ method: "GET" }).handler(async () => {
  const { lanIPv4 } = await import("./lan.server");
  return { address: lanIPv4() };
});

export const createLogin = createServerFn({ method: "POST" }).handler(async () => {
  const id = freshId();
  await (await logins()).insertOne({ id, voterNo: null, created: new Date() });
  return { id };
});

export const claimLogin = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(4).max(12), voterNo: z.number().int().min(1).max(PEOPLE.length) }))
  .handler(async ({ data }) => {
    const collection = await logins();
    const row = await collection.findOne({ id: data.id });
    if (!current(row)) return { ok: false as const };
    await collection.updateOne({ id: data.id }, { $set: { voterNo: data.voterNo } });
    return { ok: true as const };
  });

export const clearLogins = createServerFn({ method: "POST" }).handler(async () => {
  await (await logins()).deleteMany({});
  return { ok: true as const };
});

export const pollLogin = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(4).max(12) }))
  .handler(async ({ data }) => {
    const row = await (await logins()).findOne({ id: data.id });
    if (!current(row)) return { voterNo: null as number | null, missing: true };
    return { voterNo: typeof row?.voterNo === "number" ? row.voterNo : null, missing: false };
  });