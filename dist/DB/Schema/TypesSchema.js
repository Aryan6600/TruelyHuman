import mongoose, { Model, Schema } from 'mongoose';
const TypesSchema = new Schema({
    name: {
        required: true,
        type: String
    },
    doj: {
        type: Date,
        default: Date.now,
        required: false
    }
});
const TypesModel = mongoose.models.Types || mongoose.model("Types", TypesSchema);
export default TypesModel;
//# sourceMappingURL=TypesSchema.js.map