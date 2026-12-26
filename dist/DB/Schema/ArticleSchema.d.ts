import mongoose, { Model } from 'mongoose';
export interface IArticle {
    title: string;
    date: Date;
    author: mongoose.ObjectId;
    subtitle: string;
    body: string;
    slug: string;
    article_type: mongoose.ObjectId;
    article_image?: string;
}
declare const ArticleModel: Model<IArticle, {}, {}, {}, mongoose.Document<unknown, {}, IArticle, {}, mongoose.DefaultSchemaOptions> & IArticle & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, IArticle & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export default ArticleModel;
//# sourceMappingURL=ArticleSchema.d.ts.map