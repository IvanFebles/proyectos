export type Role = "admin" | "empresa" | "pm" | "clientefinal";

export interface CompanyMember {
  id: number;
  company_id: number;
  profile_id: string;
  role: Role;
  company: { id: number; name: string };
}

export interface Kpis {
  activeProjects: number;
  pendingProvisions: number;
  unpaidInvoices: number;
  totalBudget: number;
}
