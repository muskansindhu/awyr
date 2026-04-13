import { z } from "zod";

const trimmedString = z.string().trim();
const sexSchema = z.enum(["male", "female"]);

export const createUserSchema = z.object({
  email: trimmedString.email("email must be a valid email address.").transform((value) => value.toLowerCase()),
  password: trimmedString.min(8, "password must be at least 8 characters long."),
  name: trimmedString.min(1, "name cannot be empty.").max(100).optional(),
  sex: trimmedString
    .toLowerCase()
    .pipe(sexSchema),
  age: z.coerce.number().int("age must be a whole number.").min(1, "age must be greater than 0."),
  height: z.coerce.number().positive("height must be greater than 0."),
  weight: z.coerce.number().positive("weight must be greater than 0.")
});

export const loginSchema = z.object({
  email: trimmedString.email("email must be a valid email address.").transform((value) => value.toLowerCase()),
  password: trimmedString.min(8, "password must be at least 8 characters long.")
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string({ required_error: "refreshToken is required." }).trim().min(1, "refreshToken is required.")
});

export const createHealthStatSchema = z.object({
  steps: z.coerce.number().int("steps must be a whole number.").min(0, "steps must be 0 or greater."),
  energy: z.coerce.number().int("energy must be a whole number.").min(0, "energy must be between 0 and 10.").max(10, "energy must be between 0 and 10."),
  menstruation: z.preprocess((value) => {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    if (typeof value === "boolean") {
      return value;
    }

    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();

      if (normalized === "true") {
        return true;
      }

      if (normalized === "false") {
        return false;
      }
    }

    return value;
  }, z.boolean({ invalid_type_error: "menstruation must be a boolean value." }).optional()),
  distance: z.coerce.number().min(0, "distance must be 0 or greater."),
  capturedAt: z
    .string()
    .datetime({ message: "capturedAt must be a valid ISO date string." })
    .optional()
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type CreateHealthStatInput = z.infer<typeof createHealthStatSchema>;
