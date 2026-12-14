import { zodResolver } from '@hookform/resolvers/zod';
import type { FieldValues, Resolver } from 'react-hook-form';
import type { ZodTypeAny } from 'zod';

/**
 * zodResolver typed for schemas whose input and output differ (defaults, coerce).
 * Usage: useForm<Input, unknown, Output>({ resolver: typedResolver<Input, Output>(schema) })
 */
export function typedResolver<TIn extends FieldValues, TOut = TIn>(schema: ZodTypeAny): Resolver<TIn, unknown, TOut> {
  return zodResolver(schema) as unknown as Resolver<TIn, unknown, TOut>;
}
