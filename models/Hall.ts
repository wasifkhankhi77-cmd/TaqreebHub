import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const HallSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    address: { type: String, required: true },
    city: { type: String, required: true, index: true },
    capacityMin: { type: Number, required: true, min: 1 },
    capacityMax: { type: Number, required: true, min: 1 },
    basePrice: { type: Number, required: true, min: 0 },
    facilities: { type: [String], default: [] },
    eventTypes: { type: [String], default: [] },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    avgRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

HallSchema.index({ name: 'text', description: 'text', city: 'text', address: 'text' });

export type HallDoc = InferSchemaType<typeof HallSchema> & { _id: mongoose.Types.ObjectId };

const Hall: Model<HallDoc> = (mongoose.models.Hall as Model<HallDoc>) || mongoose.model<HallDoc>('Hall', HallSchema);
export default Hall;
