import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(60),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    phone: z
      .string()
      .regex(/^[+0-9\s-]{7,16}$/, 'Enter a valid phone number')
      .optional()
      .or(z.literal('')),
    city: z.string().max(40).optional().or(z.literal('')),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  phone: z
    .string()
    .regex(/^[+0-9\s-]{7,16}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
  city: z.string().max(40).optional().or(z.literal('')),
  avatar: z.string().url('Enter a valid image URL').optional().or(z.literal('')),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const hallSchema = z
  .object({
    name: z.string().min(3, 'Hall name is required').max(100),
    description: z.string().min(20, 'Describe the hall in at least 20 characters').max(3000),
    images: z.array(z.string().url('Each image must be a valid URL')).min(1, 'Add at least one image').max(10),
    address: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    capacityMin: z.coerce.number().int().min(1, 'Minimum capacity must be at least 1'),
    capacityMax: z.coerce.number().int().min(1, 'Maximum capacity is required'),
    basePrice: z.coerce.number().min(1000, 'Base price must be at least Rs 1,000'),
    facilities: z.array(z.string()).default([]),
    eventTypes: z.array(z.string()).min(1, 'Select at least one event type'),
    isActive: z.boolean().default(true),
  })
  .refine((d) => d.capacityMax >= d.capacityMin, {
    message: 'Max capacity must be ≥ min capacity',
    path: ['capacityMax'],
  });
export type HallInput = z.input<typeof hallSchema>;
export type HallValues = z.output<typeof hallSchema>;

export const bookingSchema = z
  .object({
    hallId: objectId,
    startDate: z.string().min(1, 'Select a start date'),
    endDate: z.string().min(1, 'Select an end date'),
    eventType: z.string().min(1, 'Select an event type'),
    guestCount: z.coerce.number().int().min(1, 'Guest count is required'),
    specialRequests: z.string().max(1000).optional().or(z.literal('')),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });
export type BookingInput = z.input<typeof bookingSchema>;
export type BookingValues = z.output<typeof bookingSchema>;

export const bookingStatusSchema = z
  .object({
    status: z.enum(['approved', 'rejected', 'cancelled', 'completed']),
    rejectionReason: z.string().max(500).optional(),
  })
  .refine((d) => d.status !== 'rejected' || (d.rejectionReason && d.rejectionReason.trim().length >= 3), {
    message: 'Please give a reason for rejection',
    path: ['rejectionReason'],
  });

export const waitlistSchema = z
  .object({
    hallId: objectId,
    startDate: z.string().min(1, 'Select a start date'),
    endDate: z.string().min(1, 'Select an end date'),
    eventType: z.string().min(1, 'Select an event type'),
    guestCount: z.coerce.number().int().min(1),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });

export const reviewSchema = z.object({
  bookingId: objectId,
  rating: z.coerce.number().int().min(1, 'Pick a rating').max(5),
  comment: z.string().min(5, 'Write at least a few words').max(1000),
});
export type ReviewInput = z.input<typeof reviewSchema>;

export const replySchema = z.object({
  reviewId: objectId,
  adminReply: z.string().min(2, 'Reply cannot be empty').max(1000),
});

export const pricingRuleSchema = z.object({
  name: z.string().min(3, 'Name is required').max(80),
  type: z.enum(['season', 'weekend', 'lastminute', 'custom']),
  months: z.array(z.number().int().min(1).max(12)).default([]),
  days: z.array(z.number().int().min(0).max(6)).default([]),
  daysBefore: z.coerce.number().int().min(0).max(365).default(0),
  adjustment: z.coerce.number().min(-90, 'Minimum is -90%').max(200, 'Maximum is +200%'),
  isActive: z.boolean().default(true),
});
export type PricingRuleInput = z.input<typeof pricingRuleSchema>;
export type PricingRuleValues = z.output<typeof pricingRuleSchema>;

export const pricingCalcSchema = z.object({
  hallId: objectId,
  startDate: z.string().min(1),
  endDate: z.string().min(1),
});

export const adminCreateSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  phone: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/[0-9]/, 'Include at least one number'),
});
export type AdminCreateInput = z.infer<typeof adminCreateSchema>;

export const settingsSchema = z.object({
  siteName: z.string().min(2).max(40),
  supportEmail: z.string().email(),
  supportPhone: z.string().min(5).max(20),
  advancePercent: z.coerce.number().min(0).max(100),
  allowRegistrations: z.boolean(),
  autoApprove: z.boolean(),
});
export type SettingsInput = z.input<typeof settingsSchema>;

export const paymentInitSchema = z.object({ bookingId: objectId });
export const demoPaymentSchema = z.object({ bookingId: objectId, result: z.enum(['success', 'failed']) });
