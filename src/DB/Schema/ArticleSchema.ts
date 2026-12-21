import mongoose,{Model, Schema} from 'mongoose'

export interface IArticle {
  title: string,
  date: Date,
  author: mongoose.ObjectId,
  subtitle: string,
  body: string,
  slug:string,
  article_type:mongoose.ObjectId
}

const ArticleSchema:Schema<IArticle> = new Schema<IArticle>({
  title: {
    required: true,
    type:String
  },
  date: {
    type: Date,
    default: Date.now,
    required:false
  },
  author: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: 'Authors',
    required:true
  },
  subtitle: {
    required: false,
    type:String
  },
  body: {
    type: String,
    required:true
  },
  slug: {
    type: String,
    required:false
  },
  article_type:{
    type:mongoose.SchemaTypes.ObjectId,
    ref:'Types',
    required:true
  }
})

const ArticleModel = (mongoose.models.Articles as Model<IArticle>) || mongoose.model<IArticle>("Articles",ArticleSchema)

export default ArticleModel;
