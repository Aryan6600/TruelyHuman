import mongoose, { Model, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
const AuthorSchema = new Schema({
    name: {
        required: true,
        type: String
    },
    doj: {
        type: Date,
        default: Date.now,
        required: false
    },
    profile_image: {
        required: false,
        type: String
    },
    bio: {
        type: String,
        required: true
    },
    tags: {
        type: [String],
        required: false
    },
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
});
AuthorSchema.pre('save', async function () {
    if (!this.isModified('password'))
        return;
    this.password = await bcrypt.hash(this.password, 12);
});
const AuthorModel = mongoose.models.Authors || mongoose.model("Authors", AuthorSchema);
export default AuthorModel;
//# sourceMappingURL=AuthorSchema.js.map