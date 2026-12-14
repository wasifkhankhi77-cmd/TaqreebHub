import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const BookingSchema = new Schema(
  {
    bookingId: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hallId: { type: Schema.Types.ObjectId, ref: 'Hall', required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    eventType: { type: String, required: true },
    guestCount: { type: Number, required: true, min: 1 },
    specialRequests: { type: String, default: '' },
    basePrice: { type: Number, required: true },
    finalPrice: { type: Number, required: true },
    priceBreakdown: {
      base: { type: Number, default: 0 },
      surcharges: {
        type: [{ label: String, amount: Number, percent: Number }],
        default: [],
      },
      discount: { type: Number, default: 0 },
      discounts: {
        type: [{ label: String, amount: Number, percent: Number }],
        default: [],
      },
      days: { type: Number, default: 1 },
    },
    advancePaid: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, default: '' },
    // Online advance payment (JazzCash). The amount due is stored in advancePaid (advance % of finalPrice).
    paymentStatus: { type: String, enum: ['unpaid', 'pending', 'paid', 'failed'], default: 'unpaid' },
    paymentMethod: { type: String, default: '' },
    paymentRef: { type: String, default: '', index: true },
    paidAmount: { type: Number, default: 0 },
    paidAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

BookingSchema.index({ hallId: 1, startDate: 1, endDate: 1 });

export type BookingDoc = InferSchemaType<typeof BookingSchema> & { _id: mongoose.Types.ObjectId };

const Booking: Model<BookingDoc> =
  (mongoose.models.Booking as Model<BookingDoc>) || mongoose.model<BookingDoc>('Booking', BookingSchema);
export default Booking;
