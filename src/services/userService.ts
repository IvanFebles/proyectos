import type { UserRepository } from "../data/userRepository.js";
import { UserEntity } from "../domain/user.js";
import { accessRequestSchema, createUserSchema, type AccessRequest, type CreateUserRequest } from "../schemas/userSchemas.js";
import { AppError, NotFoundError, UnauthorizedError } from "../shared/errors.js";
import type { Logger } from "../shared/logger.js";

export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly logger: Logger,
  ) {}

  async registerUser(input: unknown) {
    const validated: CreateUserRequest = createUserSchema.parse(input);
    UserEntity.assertSecureName(validated.name);

    const existing = await this.userRepository.findByEmail(validated.email);
    if (existing) {
      throw new AppError("Email is already registered.", "EMAIL_CONFLICT", 409, {
        email: validated.email,
      });
    }

    const created = await this.userRepository.create({
      email: validated.email.trim().toLowerCase(),
      name: validated.name.trim(),
      role: validated.role,
    });

    this.logger.info("User registered", { userId: created.id, role: created.role });
    return UserEntity.sanitize(created);
  }

  async authorizeAccess(input: unknown): Promise<boolean> {
    const validated: AccessRequest = accessRequestSchema.parse(input);

    const requester = await this.userRepository.findById(validated.requesterId);
    if (!requester) {
      throw new NotFoundError("Requester was not found.", { requesterId: validated.requesterId });
    }

    if (!UserEntity.canAccess(requester, validated.resourceOwnerId)) {
      this.logger.warn("Unauthorized access attempt", {
        requesterId: validated.requesterId,
        resourceOwnerId: validated.resourceOwnerId,
      });
      throw new UnauthorizedError("You do not have permission to access this resource.");
    }

    return true;
  }
}
