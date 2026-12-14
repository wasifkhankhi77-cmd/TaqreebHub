import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const WaitlistSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hallId: { type: Schema.Types.ObjectId, ref: 'Hall', required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    eventType: { type: String, required: true },
    guestCount: { type: Number, required: true, min: 1 },
    position: { type: Number, default: 1 },
    status: { type: String, enum: ['waiting', 'promoted', 'expired'], default: 'waiting', index: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export type WaitlistDoc = InferSchemaType<typeof WaitlistSchema> & { _id: mongoose.Types.ObjectId };

const Waitlist: Model<WaitlistDoc> =
  (mongoose.models.Waitlist as Model<WaitlistDoc>) || mongoose.model<WaitlistDoc>('Waitlist', WaitlistSchema);
export default Waitlist;
