import mongoose,{Model, Schema} from 'mongoose'

interface ITypes {
  name: string,
  doj: Date
}

const TypesSchema:Schema<ITypes> = new Schema<ITypes>({
  name: {
    required: true,
    type:String
  }, 
  doj: {
    type: Date,
    default: Date.now,
    required:false
  }
})

const TypesModel = (mongoose.models.Types as Model<ITypes>) || mongoose.model<ITypes>("Types",TypesSchema)

export default TypesModel;
