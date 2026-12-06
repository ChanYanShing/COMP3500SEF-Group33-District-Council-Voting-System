import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";
import { CONSTITUENCIES, DISTRICTS, OFFICER, PEOPLE, REGISTER } from "../src/lib/election/model.ts";

function uriFromEnv() {
  const text = readFileSync(new URL("../.env", import.meta.url), "utf8");
  const line = text.split("\n").find((row) => row.startsWith("MONGODB_URI="));
  if (!line) throw new Error("MONGODB_URI is missing");
  return line.slice("MONGODB_URI=".length).trim();
}

const client = new MongoClient(uriFromEnv(), { serverSelectionTimeoutMS: 15000 });
await client.connect();
const db = client.db("district_voting");

const districts = DISTRICTS.map((district) => ({
  id: district.id,
  zh: district.zh,
  en: district.en,
  openAt: null,
  closeAt: null,
}));
const candidates = CONSTITUENCIES.flatMap((area) =>
  area.candidates.map((candidate) => ({
    id: candidate.id,
    constituencyId: area.id,
    districtId: area.districtId,
    chineseName: candidate.chineseName,
    englishName: candidate.englishName,
    note: candidate.note,
  })),
);
const constituencies = CONSTITUENCIES.map((area) => ({
  id: area.id,
  code: area.code,
  zh: area.zh,
  en: area.en,
  districtId: area.districtId,
  seats: area.seats,
}));
const registers = REGISTER.map((entry) => ({
  hkid: entry.hkid,
  address: entry.address,
  districtId: entry.districtId,
  constituencyId: entry.constituencyId,
}));
const voters = PEOPLE.map((person) => ({
  no: person.no,
  id: person.id,
  chineseName: person.chineseName,
  englishName: person.englishName,
  hkid: person.hkid,
  mobile: person.mobile,
  address: person.address,
  districtId: person.districtId,
  constituencyId: person.constituencyId,
}));

await db.collection("districts").deleteMany({});
await db.collection("constituencies").deleteMany({});
await db.collection("candidates").deleteMany({});
await db.collection("registers").deleteMany({});
await db.collection("voters").deleteMany({});
await db.collection("officers").deleteMany({});
await db.collection("ballots").deleteMany({});
await db.collection("participation").deleteMany({});
await db.collection("districts").insertMany(districts);
await db.collection("constituencies").insertMany(constituencies);
await db.collection("candidates").insertMany(candidates);
await db.collection("registers").insertMany(registers);
await db.collection("voters").insertMany(voters);
await db.collection("officers").insertOne({ account: OFFICER.account, pin: OFFICER.pin });
await db.collection("ballots").createIndex({ reference: 1 }, { unique: true });
await db.collection("participation").createIndex({ hkid: 1 }, { unique: true });
await db.collection("registers").createIndex({ hkid: 1 }, { unique: true });
await db.collection("voters").createIndex({ no: 1 }, { unique: true });

const names = await db.listCollections().toArray();
const counts = {};
for (const name of ["districts", "constituencies", "candidates", "registers", "voters", "officers", "ballots", "participation"]) {
  counts[name] = await db.collection(name).countDocuments();
}
console.log(JSON.stringify({ collections: names.map((item) => item.name).sort(), counts }));
await client.close();
