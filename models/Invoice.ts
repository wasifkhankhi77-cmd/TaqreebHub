import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const InvoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hallId: { type: Schema.Types.ObjectId, ref: 'Hall', required: true },
    amount: { type: Number, required: true },
    pdfUrl: { type: String, default: '' },
    status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export type InvoiceDoc = InferSchemaType<typeof InvoiceSchema> & { _id: mongoose.Types.ObjectId };

const Invoice: Model<InvoiceDoc> =
  (mongoose.models.Invoice as Model<InvoiceDoc>) || mongoose.model<InvoiceDoc>('Invoice', InvoiceSchema);
export default Invoice;
