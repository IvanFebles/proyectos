"use client";

import { can } from "@/lib/rbac";
import { Role } from "@/lib/types";

export function Guard({ role, permission, children }: { role: Role | null; permission: string; children: React.ReactNode }) {
  if (!role || !can(role, permission)) return null;
  return <>{children}</>;
}
