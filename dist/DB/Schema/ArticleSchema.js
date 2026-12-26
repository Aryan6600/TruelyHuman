import mongoose, { Model, Schema } from 'mongoose';
const ArticleSchema = new Schema({
    title: {
        required: true,
        type: String
    },
    date: {
        type: Date,
        default: Date.now,
        required: false
    },
    author: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Authors',
        required: true
    },
    subtitle: {
        required: false,
        type: String
    },
    body: {
        type: String,
        required: true
    },
    slug: {
        type: String,
        required: false
    },
    article_type: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Types',
        required: true
    },
    article_image: {
        type: String,
        required: false,
        default: ''
    }
});
const ArticleModel = mongoose.models.Articles || mongoose.model("Articles", ArticleSchema);
export default ArticleModel;
//# sourceMappingURL=ArticleSchema.js.map