import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

/** Single-document platform settings, edited by the Super Admin. */
const SettingSchema = new Schema(
  {
    key: { type: String, default: 'platform', unique: true },
    siteName: { type: String, default: 'TaqreebHub' },
    supportEmail: { type: String, default: 'support@taqreebhub.com' },
    supportPhone: { type: String, default: '+92 300 0000000' },
    advancePercent: { type: Number, default: 25, min: 0, max: 100 },
    currency: { type: String, default: 'PKR' },
    allowRegistrations: { type: Boolean, default: true },
    autoApprove: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export type SettingDoc = InferSchemaType<typeof SettingSchema> & { _id: mongoose.Types.ObjectId };

const Setting: Model<SettingDoc> =
  (mongoose.models.Setting as Model<SettingDoc>) || mongoose.model<SettingDoc>('Setting', SettingSchema);
export default Setting;
