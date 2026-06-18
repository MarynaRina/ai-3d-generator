import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI ?? "";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalAny = global as any;

const cached: MongooseCache = globalAny.mongoose || {
  conn: null,
  promise: null,
};

async function dbConnect() {
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not defined");
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then((m) => m);
    globalAny.mongoose = cached;
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export default dbConnect;
