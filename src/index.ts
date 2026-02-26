import { ZodError } from "zod";
import { InMemoryUserRepository } from "./data/userRepository.js";
import { UserService } from "./services/userService.js";
import { AppError } from "./shared/errors.js";
import { logger } from "./shared/logger.js";

async function main(): Promise<void> {
  const userRepository = new InMemoryUserRepository();
  const userService = new UserService(userRepository, logger);

  try {
    const admin = await userService.registerUser({
      email: "admin@example.com",
      name: "Administrator",
      role: "admin",
    });

    logger.info("Created initial user", { admin });
  } catch (error: unknown) {
    handleError(error);
  }
}

function handleError(error: unknown): void {
  if (error instanceof ZodError) {
    logger.error("Validation failed", {
      issues: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    });
    return;
  }

  if (error instanceof AppError) {
    logger.error(error.message, {
      code: error.code,
      statusCode: error.statusCode,
      details: error.details,
    });
    return;
  }

  logger.error("Unexpected error", { error: String(error) });
}

await main();
