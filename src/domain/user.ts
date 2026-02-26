import { AppError } from "../shared/errors.js";

export type UserRole = "admin" | "user";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

export class UserEntity {
  static canAccess(requester: User, resourceOwnerId: string): boolean {
    return requester.role === "admin" || requester.id === resourceOwnerId;
  }

  static sanitize(user: User): Omit<User, "createdAt"> & { createdAt: string } {
    return {
      ...user,
      email: user.email.toLowerCase().trim(),
      name: user.name.trim(),
      createdAt: user.createdAt.toISOString(),
    };
  }

  static assertSecureName(name: string): void {
    if (/[<>]/.test(name)) {
      throw new AppError("Name contains invalid characters.", "INVALID_NAME", 422);
    }
  }
}
