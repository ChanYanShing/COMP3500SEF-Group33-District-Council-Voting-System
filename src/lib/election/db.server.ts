import { readFileSync } from "node:fs";
import { MongoClient, type Db } from "mongodb";

function envValue(name: string) {
  if (process.env[name]) return process.env[name];
  try {
    const text = readFileSync(".env", "utf8");
    const line = text.split("\n").find((row) => row.startsWith(`${name}=`));
    return line?.slice(name.length + 1).trim();
  } catch {
    return undefined;
  }
}

const globalDb = globalThis as typeof globalThis & { __districtDb?: Promise<Db> };

export function getDb() {
  if (!globalDb.__districtDb) {
    const uri = envValue("MONGODB_URI");
    if (!uri) throw new Error("MONGODB_URI is missing");
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    let pending: Promise<Db> | undefined;
    pending = client.connect().then(async () => {
      const database = client.db(envValue("MONGODB_DB") || "district_voting");
      await database.collection("logins").createIndex({ id: 1 }, { unique: true });
      await database.collection("officer_sessions").createIndex({ token: 1 }, { unique: true });
      return database;
    });
    pending = pending.catch((error: unknown) => {
      if (globalDb.__districtDb === pending) globalDb.__districtDb = undefined;
      throw error;
    });
    globalDb.__districtDb = pending;
  }
  return globalDb.__districtDb;
}
