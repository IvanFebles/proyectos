import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email().max(255),
  name: z.string().trim().min(2).max(80),
  role: z.enum(["admin", "user"]).default("user"),
});

export const accessRequestSchema = z.object({
  requesterId: z.string().uuid(),
  resourceOwnerId: z.string().uuid(),
});

export type CreateUserRequest = z.infer<typeof createUserSchema>;
export type AccessRequest = z.infer<typeof accessRequestSchema>;
