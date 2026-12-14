import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['super-admin', 'admin', 'user'], default: 'user', index: true },
    phone: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    isBanned: { type: Boolean, default: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: mongoose.Types.ObjectId };

const User: Model<UserDoc> = (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>('User', UserSchema);
export default User;
