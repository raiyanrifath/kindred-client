import "server-only";
import { MongoClient } from "mongodb";
import { serverEnv } from "./server-env";

/**
 * One shared MongoClient for Better Auth. In development Next.js reloads
 * modules often, so the client is cached on globalThis to avoid opening a
 * new connection pool on every reload.
 */
const globalForMongo = globalThis as unknown as { kindredMongoClient?: MongoClient };

export const mongoClient =
  globalForMongo.kindredMongoClient ??
  new MongoClient(serverEnv.MONGODB_URI, { appName: "kindred-client", serverSelectionTimeoutMS: 10_000 });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.kindredMongoClient = mongoClient;
}

export const authDb = mongoClient.db(serverEnv.MONGODB_DB_NAME);
