import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CONSTITUENCIES, DISTRICTS, constituencyById, constituenciesIn, windowState } from "./model";
import { checkpoint } from "./checkpoint";

const officerTokens = globalThis as typeof globalThis & { __officerTokens?: Set<string> };

function tokens() {
  if (!officerTokens.__officerTokens) officerTokens.__officerTokens = new Set();
  return officerTokens.__officerTokens;
}

async function rememberOfficer(token: string) {
  const database = await db();
  await database.collection("officer_sessions").updateOne({ token }, { $set: { token, created: new Date() } }, { upsert: true });
  tokens().add(token);
}

async function officerAllowed(token: string) {
  if (tokens().has(token)) return true;
  const database = await db();
  const row = await database.collection("officer_sessions").findOne({ token }, { projection: { _id: 1 } });
  if (!row) return false;
  tokens().add(token);
  return true;
}

function officerToken() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (value) => alphabet[value % alphabet.length]).join("");
}

function reference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (value) => alphabet[value % alphabet.length]).join("");
}

async function db() {
  const { getDb } = await import("./db.server");
  return getDb();
}

function registerReason(constituencyId: string, registeredConstituencyId: string | null) {
  const authorised = constituencyById(constituencyId);
  if (!authorised) {
    return "智方便授權的住址不屬於今次投票的選區。 The residential address authorised through iAM Smart is not in a constituency for this poll.";
  }
  if (!registeredConstituencyId) {
    return "香港身份證號碼不在該次投票的現行選民登記冊內。 The identity card number is not on the register in force for this poll.";
  }
  if (registeredConstituencyId !== constituencyId) {
    const registered = constituencyById(registeredConstituencyId);
    return `智方便授權的住址屬於${authorised.zh}，選民登記冊上的主要住址屬於${registered?.zh ?? "另一選區"}，不能投票。 The address authorised through iAM Smart and the principal address on the electoral register are not in the same constituency.`;
  }
  return null;
}

export const loadSchedules = createServerFn({ method: "GET" }).handler(async () => {
  const database = await db();
  const [rows, closedRows] = await Promise.all([
    database.collection("districts").find({}, { projection: { _id: 0, id: 1, openAt: 1, closeAt: 1 } }).toArray(),
    database.collection("closed_constituencies").find({}, { projection: { _id: 0, id: 1 } }).toArray(),
  ]);
  const schedules: Record<string, { openAt: string; closeAt: string }> = {};
  for (const row of rows) {
    if (typeof row.openAt === "string" && typeof row.closeAt === "string") schedules[row.id] = { openAt: row.openAt, closeAt: row.closeAt };
  }
  return { schedules, closed: closedRows.map((row) => String(row.id)) };
});

export const loadOfficer = createServerFn({ method: "GET" }).handler(async () => {
  const database = await db();
  const [districts, ballots, closedRows] = await Promise.all([
    database.collection("districts").find({}, { projection: { _id: 0, id: 1, openAt: 1, closeAt: 1 } }).toArray(),
    database.collection("ballots").find({}, { projection: { _id: 0, constituencyId: 1, candidateId: 1 } }).toArray(),
    database.collection("closed_constituencies").find({}, { projection: { _id: 0, id: 1 } }).toArray(),
  ]);
  const closedIds = new Set(closedRows.map((row) => String(row.id)));
  return {
    rows: DISTRICTS.map((district) => {
      const row = districts.find((item) => item.id === district.id);
      const openAt = typeof row?.openAt === "string" ? row.openAt : "";
      const closeAt = typeof row?.closeAt === "string" ? row.closeAt : "";
      const schedule = openAt && closeAt ? { openAt, closeAt } : undefined;
      const state = windowState(schedule);
      const constituencies =
        state === "open" || state === "closed"
          ? constituenciesIn(district.id).map((area) => {
              const closed = state === "closed" || closedIds.has(area.id);
              if (!closed) return { id: area.id, closed: false, counts: null };
              const ranked = area.candidates
                .map((candidate) => ({
                  candidateId: candidate.id,
                  count: ballots.filter((ballot) => ballot.candidateId === candidate.id).length,
                }))
                .sort((a, b) => b.count - a.count);
              const elected = new Set(ranked.filter((item) => item.count > 0).slice(0, area.seats).map((item) => item.candidateId));
              return {
                id: area.id,
                closed: true,
                counts: ranked.map((item) => ({ ...item, elected: elected.has(item.candidateId) })),
              };
            })
          : null;
      return { id: district.id, openAt, closeAt, constituencies };
    }),
  };
});

export const checkVoter = createServerFn({ method: "POST" })
  .validator(z.object({ hkid: z.string().min(1), constituencyId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const database = await db();
    const record = await database.collection("registers").findOne({ hkid: data.hkid }, { projection: { _id: 0, constituencyId: 1 } });
    const reason = registerReason(data.constituencyId, record?.constituencyId ?? null);
    if (reason) return { ok: false as const, reason };
    const voted = await database.collection("participation").findOne({ hkid: data.hkid }, { projection: { _id: 1 } });
    return { ok: true as const, already: Boolean(voted) };
  });

export const castBallot = createServerFn({ method: "POST" })
  .validator(z.object({ hkid: z.string().min(1), constituencyId: z.string().min(1), candidateId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const database = await db();
    const area = constituencyById(data.constituencyId);
    const record = await database.collection("registers").findOne({ hkid: data.hkid }, { projection: { _id: 0, constituencyId: 1 } });
    const reason = registerReason(data.constituencyId, record?.constituencyId ?? null);
    if (reason || !area) return { ok: false as const, message: "請重新登入。 Sign in again." };
    const district = await database.collection("districts").findOne({ id: area.districtId }, { projection: { _id: 0, openAt: 1, closeAt: 1 } });
    const schedule =
      typeof district?.openAt === "string" && typeof district?.closeAt === "string"
        ? { openAt: district.openAt, closeAt: district.closeAt }
        : undefined;
    if (windowState(schedule) !== "open") return { ok: false as const, message: "此選區選舉尚未開放。開始前或結束後的投票會被拒絕。 A vote outside the opening hours is rejected." };
    const closed = await database.collection("closed_constituencies").findOne({ id: data.constituencyId }, { projection: { _id: 1 } });
    if (closed) return { ok: false as const, message: "此選區選舉已關閉。 The election for this constituency has been closed." };
    const known = area.candidates.some((candidate) => candidate.id === data.candidateId);
    if (!known) return { ok: false as const, message: "請選擇一名候選人。 Select one candidate." };
    const ticket = reference();
    try {
      await database.collection("participation").insertOne({ hkid: data.hkid, constituencyId: data.constituencyId });
    } catch {
      return { ok: false as const, message: "已經投過票。不能再次投票。 A second vote is rejected. The count is unchanged." };
    }
    try {
      await database.collection("ballots").insertOne({
        constituencyId: data.constituencyId,
        candidateId: data.candidateId,
        reference: ticket,
      });
    } catch (error) {
      await database.collection("participation").deleteOne({ hkid: data.hkid });
      throw error;
    }
    return { ok: true as const, reference: ticket };
  });

export const saveWindow = createServerFn({ method: "POST" })
  .validator(z.object({ token: z.string().min(8), openAt: z.string(), closeAt: z.string() }))
  .handler(async ({ data }) => {
    if (!(await officerAllowed(data.token))) return { ok: false as const, message: "請重新登入。 Sign in again." };
    if (!data.openAt || !data.closeAt) return { ok: false as const, message: "請同時設定開始和結束時間。 Set both an opening time and a closing time." };
    if (windowState({ openAt: data.openAt, closeAt: data.closeAt }) === "unset") {
      return { ok: false as const, message: "結束時間必須晚於開始時間。 The closing time must be later than the opening time." };
    }
    const database = await db();
    await database.collection("closed_constituencies").deleteMany({});
    await database.collection("districts").updateMany({}, { $set: { openAt: data.openAt, closeAt: data.closeAt } });
    return { ok: true as const };
  });

export const closeConstituency = createServerFn({ method: "POST" })
  .validator(z.object({ token: z.string().min(8), constituencyId: z.string().min(1) }))
  .handler(async ({ data }) => {
    if (!(await officerAllowed(data.token))) return { ok: false as const, message: "請重新登入。 Sign in again." };
    const area = constituencyById(data.constituencyId);
    if (!area) return { ok: false as const, message: "找不到這個選區。 This constituency was not found." };
    const database = await db();
    const district = await database.collection("districts").findOne({ id: area.districtId }, { projection: { _id: 0, openAt: 1, closeAt: 1 } });
    const schedule =
      typeof district?.openAt === "string" && typeof district?.closeAt === "string"
        ? { openAt: district.openAt, closeAt: district.closeAt }
        : undefined;
    if (windowState(schedule) !== "open") return { ok: false as const, message: "此選區選舉尚未開放。 This constituency is not open." };
    await database.collection("closed_constituencies").updateOne(
      { id: area.id },
      { $set: { id: area.id, closedAt: new Date().toISOString() } },
      { upsert: true },
    );
    return { ok: true as const };
  });

export const signOfficer = createServerFn({ method: "POST" })
  .validator(z.object({ account: z.string(), pin: z.string() }))
  .handler(async ({ data }) => {
    const database = await db();
    const officer = await database.collection("officers").findOne({ account: data.account.trim(), pin: data.pin.trim() }, { projection: { _id: 1 } });
    if (!officer) return { ok: false as const, token: null };
    const token = officerToken();
    await rememberOfficer(token);
    return { ok: true as const, token };
  });

export const resetDatabase = createServerFn({ method: "POST" })
  .validator(z.object({ token: z.string().min(8) }))
  .handler(async ({ data }) => {
    if (!(await officerAllowed(data.token))) return { ok: false as const };
    const database = await db();
    for (const [name, rows] of Object.entries(checkpoint)) {
      const collection = database.collection(name);
      await collection.deleteMany({});
      if (!rows.length) continue;
      await collection.insertMany(
        rows.map((row) => {
          const copy: Record<string, unknown> = { ...row };
          if (typeof copy.created === "string") copy.created = new Date(copy.created);
          return copy;
        }),
      );
    }
    tokens().clear();
    for (const row of checkpoint.officer_sessions) tokens().add(row.token);
    await database.collection("closed_constituencies").deleteMany({});
    return { ok: true as const };
  });
