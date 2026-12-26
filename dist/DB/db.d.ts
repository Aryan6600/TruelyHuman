import mongoose, { type Mongoose } from 'mongoose';
interface MongoCache {
    promise: Promise<Mongoose> | null;
    conn: Mongoose | null;
}
declare global {
    var MongoThis: MongoCache | undefined;
}
export declare function ConnectDB(): Promise<typeof mongoose>;
export default mongoose;
//# sourceMappingURL=db.d.ts.map