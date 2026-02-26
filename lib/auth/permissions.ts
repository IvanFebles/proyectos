import { Role } from "@/lib/types";

export const rolePermissions: Record<Role, string[]> = {
  admin: ["/dashboard", "/projects", "/invoices", "/fund-provisions"],
  empresa: ["/dashboard", "/projects", "/invoices", "/fund-provisions"],
  pm: ["/dashboard", "/projects", "/invoices", "/fund-provisions"],
  clientefinal: ["/dashboard", "/projects", "/invoices", "/fund-provisions"]
};

export function canMutate(role: Role): boolean {
  return ["admin", "empresa", "pm"].includes(role);
}

export function canDeleteCompanyData(role: Role): boolean {
  return ["admin", "empresa"].includes(role);
}

export function isReadOnly(role: Role): boolean {
  return role === "clientefinal";
}
