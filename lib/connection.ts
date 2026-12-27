import mongoose, { Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.__mongooseCache = cache;

export function isDatabaseConfigured(): boolean {
  const url = process.env.CONNECTION_URL?.trim();
  return Boolean(url && (url.startsWith("mongodb://") || url.startsWith("mongodb+srv://")));
}

export const mongoConnect = async (): Promise<Mongoose | null> => {
  const connectionUrl = process.env.CONNECTION_URL?.trim();

  if (!connectionUrl) {
    return null;
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(connectionUrl, {
      dbName: "gojogames",
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (err) {
    cache.promise = null;
    cache.conn = null;
    console.error("Error conectando a MongoDB:", err);
    throw err;
  }
};
