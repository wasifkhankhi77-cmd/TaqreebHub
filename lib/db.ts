import dns from 'dns';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Some ISPs/routers fail SRV/TXT lookups needed by mongodb+srv:// URIs; use public DNS for this process.
if (MONGODB_URI?.startsWith('mongodb+srv://')) dns.setServers(['8.8.8.8', '1.1.1.1']);

interface Cache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const g = globalThis as unknown as { _mongoose?: Cache };
const cached: Cache = g._mongoose ?? (g._mongoose = { conn: null, promise: null });

export async function connectDB(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and add your connection string.');
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false, dbName: dbNameFromUri(MONGODB_URI) })
      .then((m) => m);
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}

/** If the URI has no database path, fall back to "taqreebhub". */
function dbNameFromUri(uri: string): string | undefined {
  try {
    const afterHost = uri.replace(/^mongodb(\+srv)?:\/\/[^/]+/, '');
    const path = afterHost.split('?')[0].replace(/^\//, '');
    return path ? undefined : 'taqreebhub';
  } catch {
    return 'taqreebhub';
  }
}

export default connectDB;
