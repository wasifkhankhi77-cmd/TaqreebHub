import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const PricingRuleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['season', 'weekend', 'lastminute', 'custom'], required: true },
    condition: {
      months: { type: [Number], default: [] }, // 1-12
      days: { type: [Number], default: [] }, // 0 (Sun) - 6 (Sat)
      daysBefore: { type: Number, default: 0 },
    },
    adjustment: { type: Number, required: true }, // percent, +20 = surcharge, -15 = discount
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export type PricingRuleDoc = InferSchemaType<typeof PricingRuleSchema> & { _id: mongoose.Types.ObjectId };

const PricingRule: Model<PricingRuleDoc> =
  (mongoose.models.PricingRule as Model<PricingRuleDoc>) ||
  mongoose.model<PricingRuleDoc>('PricingRule', PricingRuleSchema);
export default PricingRule;
