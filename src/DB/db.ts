import mongoose, { type Mongoose } from 'mongoose'
import { config } from 'dotenv'
config();

interface MongoCache{
  promise: Promise<Mongoose> | null,
  conn:Mongoose | null
}

const MONGO_CONN_STR = process.env.MONGO_CONN_STR

if (!MONGO_CONN_STR) {
  throw new Error("Mongodb Connection string(MONGO_CONN_STR) not found in .env");
}

declare global {
  var MongoThis: MongoCache | undefined
}

const cached: MongoCache = globalThis.MongoThis ?? {
  conn: null,
  promise:null
}

globalThis.MongoThis = cached

export async function ConnectDB() {
  if (cached.conn && mongoose.connection.readyState == 1) {
    return cached.conn
  }

  if (!cached.promise) {
    const parameters: mongoose.ConnectOptions = {

    };
    cached.promise = mongoose.connect(MONGO_CONN_STR!, parameters).then(m => {
      return m;
    })
  }

  try {
    cached.conn = await cached.promise
  } catch (error) {
    console.log("Error while connecting to mongodb, Promise can't be resolved.")
    cached.promise = null;
    throw error
  }

  return cached.conn
}

export default mongoose;
