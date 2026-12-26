import mongoose from 'mongoose';
export interface IAuthor {
    name: string;
    doj: Date;
    profile_image: string;
    bio: string;
    tags: [string];
    username: string;
    email: string;
    password: string;
}
declare const AuthorModel: mongoose.Model<IAuthor, {}, {}, {}, mongoose.Document<unknown, {}, IAuthor, {}, mongoose.DefaultSchemaOptions> & IAuthor & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, IAuthor & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export default AuthorModel;
//# sourceMappingURL=AuthorSchema.d.ts.map