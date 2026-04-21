import { z } from "zod";

const localDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const resourceIdSchema = z.string().trim().min(1);

export const nonEmptyStringSchema = z.string().trim().min(1);

export const nullableNonEmptyStringSchema = z.union([nonEmptyStringSchema, z.null()]);

export const localDateSchema = z
  .string()
  .regex(localDatePattern, "Expected an ISO local date in YYYY-MM-DD format.");

export const isoDateTimeSchema = z.string().datetime({ offset: true });

export const timezoneSchema = nonEmptyStringSchema;

export const percentScoreSchema = z.number().min(0).max(1);

export const stringListSchema = z.array(nonEmptyStringSchema);

export const queryBooleanSchema = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((value) => (typeof value === "boolean" ? value : value === "true"));

export function requireAtLeastOneKey<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  message: string,
) {
  return schema.refine((value) => Object.keys(value).length > 0, {
    message
  });
}
