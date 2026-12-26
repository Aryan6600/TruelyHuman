import mongoose, { Model } from 'mongoose';
interface ITypes {
    name: string;
    doj: Date;
}
declare const TypesModel: Model<ITypes, {}, {}, {}, mongoose.Document<unknown, {}, ITypes, {}, mongoose.DefaultSchemaOptions> & ITypes & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, ITypes & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export default TypesModel;
//# sourceMappingURL=TypesSchema.d.ts.map