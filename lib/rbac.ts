import { Role } from "./types";

export const rolePermissions: Record<Role, string[]> = {
  admin: ["all"],
  empresa: ["budgets.write", "invoices.write", "provisions.approve"],
  pm: ["projects.write", "tasks.write", "provisions.request"],
  clientefinal: ["projects.read_own", "invoices.read_own"]
};

export function can(role: Role, permission: string): boolean {
  return rolePermissions[role]?.includes("all") || rolePermissions[role]?.includes(permission);
}
