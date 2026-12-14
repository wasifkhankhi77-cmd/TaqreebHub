import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const ReviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hallId: { type: Schema.Types.ObjectId, ref: 'Hall', required: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
    adminReply: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export type ReviewDoc = InferSchemaType<typeof ReviewSchema> & { _id: mongoose.Types.ObjectId };

const Review: Model<ReviewDoc> =
  (mongoose.models.Review as Model<ReviewDoc>) || mongoose.model<ReviewDoc>('Review', ReviewSchema);
export default Review;
